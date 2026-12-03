# UT2_2_3 · MongoDB · Relaciones entre documentos

En esta práctica van a guardar restaurantes e inspecciones en dos colecciones y a consultar los datos juntos. Los datos son ficticios y se crean con los comandos del guion.

## 1. ¿Qué queremos relacionar?

Un restaurante puede tener varias inspecciones y cada inspección corresponde a un único restaurante. Es una relación **uno a muchos (1:N)**. El Faro todavía tiene cero inspecciones.

| Colección | Qué guarda | Campo que vamos a usar |
| --- | --- | --- |
| `restaurantes` | Un documento por restaurante | `_id` identifica el restaurante. |
| `inspecciones` | Un documento por inspección | `restauranteId` guarda el `_id` del restaurante. |

Guardamos el identificador en cada inspección porque el historial puede seguir creciendo. Usaremos identificadores de texto cortos para ver con claridad qué valores deben coincidir.

## 2. Preparamos la base de datos

Con el servicio de MongoDB iniciado, abran la terminal y entren en la consola.

```bash
mongosh
```

Seleccionen la base de datos de prácticas. Si repiten la práctica desde el principio, elijan otro nombre para evitar identificadores duplicados. Continúen en la misma sesión de `mongosh` para poder reutilizar la constante que crearán más adelante.

```javascript
use bda_relaciones_aula
db
```

**Resultado esperado:** `db` muestra `bda_relaciones_aula`.

```javascript
db.createCollection("restaurantes")
db.createCollection("inspecciones")
```

Insertamos los restaurantes.

```javascript
db.restaurantes.insertMany([
  { _id: "1001", nombre: "El Mirador" },
  { _id: "1002", nombre: "La Salina" },
  { _id: "1003", nombre: "El Faro" }
])
```

Insertamos las inspecciones.

```javascript
db.inspecciones.insertMany([
  { _id: "I01", restauranteId: "1001", puntuacion: 8 },
  { _id: "I02", restauranteId: "1001", puntuacion: 9 },
  { _id: "I03", restauranteId: "1002", puntuacion: 7 }
])
```

**Comprueben:** `I01` e `I02` apuntan a `1001`. ¿A qué restaurante corresponde `I03`?

## 3. ¿Podemos usar la referencia con un `find`?

Primero buscamos El Mirador por su identificador. Después buscamos las inspecciones que guardan ese mismo identificador.

```javascript
db.restaurantes.findOne({ _id: "1001" })
db.inspecciones.find({ restauranteId: "1001" }).sort({ _id: 1 })
```

**Resultado esperado:** una consulta devuelve El Mirador y la otra devuelve las inspecciones `I01` e `I02`.

## 4. Reunimos el restaurante y sus inspecciones con `$lookup`

Guardamos en una constante la etapa que vamos a reutilizar. Declárenla una sola vez en la sesión.

```javascript
const unirInspecciones = {
  $lookup: {
    from: "inspecciones",
    localField: "_id",
    foreignField: "restauranteId",
    as: "inspecciones"
  }
}
```

| Campo | Qué indica |
| --- | --- |
| `from` | Colección donde se buscan las coincidencias. |
| `localField` | Campo del restaurante del que tomamos el valor. |
| `foreignField` | Campo de la inspección con el que se compara ese valor. |
| `as` | Nombre del array que se añade al resultado. |

Ejecutamos dos etapas. `$match` selecciona El Mirador y `$lookup` incorpora sus inspecciones al resultado.

```javascript
db.restaurantes.aggregate([
  { $match: { _id: "1001" } },
  unirInspecciones
])
```

**Resultado esperado:** aparece El Mirador con un array `inspecciones` que contiene `I01` e `I02`. El orden de las inspecciones dentro del array puede variar. La consulta deja intactos los documentos almacenados.

Probamos con El Faro.

```javascript
db.restaurantes.aggregate([
  { $match: { _id: "1003" } },
  unirInspecciones
])
```

**Resultado esperado:** aparece El Faro con `inspecciones: []`. El restaurante existe y todavía no tiene inspecciones.

## 5. Probamos dos errores que MongoDB deja ejecutar

### A. Buscamos por el campo equivocado

Esta vez escribimos la etapa completa y cambiamos `foreignField` a `_id` a propósito.

```javascript
db.restaurantes.aggregate([
  { $match: { _id: "1001" } },
  {
    $lookup: {
      from: "inspecciones",
      localField: "_id",
      foreignField: "_id",
      as: "inspecciones"
    }
  }
])
```

**SIN COINCIDENCIAS.** El Mirador aparece con `inspecciones: []`. La consulta compara `1001` con los identificadores de las inspecciones, como `I01`. El campo que guarda la referencia es `restauranteId`. Vuelvan a ejecutar la consulta del apartado 4 para comprobar el cambio.

### B. Guardamos el identificador como número

```javascript
db.inspecciones.insertOne({
  _id: "I04",
  restauranteId: 1001,
  puntuacion: 6
})
```

**ACEPTADO.** La colección aún admite el número `1001`. Si repiten la consulta de El Mirador del apartado 4, seguirán viendo dos inspecciones. El identificador del restaurante está guardado como texto, `"1001"`.

Busquen la inspección por el valor numérico y corrijan el tipo de la referencia.

```javascript
db.inspecciones.find({ restauranteId: 1001 })
db.inspecciones.updateOne(
  { _id: "I04" },
  { $set: { restauranteId: "1001" } }
)
```

**CORREGIDO.** Al repetir la consulta de El Mirador, aparecen `I01`, `I02` e `I04`.

## 6. Validamos la referencia y comprobamos hasta dónde llega la regla

Recuperamos `collMod` de la práctica anterior. Ahora exigimos que `restauranteId` esté presente y sea texto.

```javascript
db.runCommand({
  collMod: "inspecciones",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["restauranteId"],
      properties: {
        restauranteId: { bsonType: "string" }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
})
```

Prueben otra vez con una referencia numérica. Ejecuten este comando por separado para ver el mensaje.

```javascript
db.inspecciones.insertOne({
  _id: "PRUEBA_TIPO",
  restauranteId: 1001,
  puntuacion: 8
})
```

**ERROR ESPERADO.** MongoDB rechaza el documento por la validación (código 121).

¿Y si escribimos un identificador de texto para un restaurante que no existe?

```javascript
db.inspecciones.insertOne({
  _id: "PRUEBA_HUERFANA",
  restauranteId: "9999",
  puntuacion: 8
})
```

**ACEPTADO.** `"9999"` cumple la regla de tipo. Una inspección cuya referencia no encuentra restaurante es un documento huérfano.

Para detectarla, empezamos desde las inspecciones, buscamos su restaurante y nos quedamos con las que tienen el array vacío. En `"restaurante.0"`, el `0` es la posición del primer elemento.

```javascript
db.inspecciones.aggregate([
  {
    $lookup: {
      from: "restaurantes",
      localField: "restauranteId",
      foreignField: "_id",
      as: "restaurante"
    }
  },
  { $match: { "restaurante.0": { $exists: false } } }
])
```

**Resultado esperado:** aparece `PRUEBA_HUERFANA` con `restaurante: []`. Borren únicamente el documento de prueba y repitan la búsqueda. El resultado debe quedar vacío.

```javascript
db.inspecciones.deleteOne({ _id: "PRUEBA_HUERFANA" })
```

## 7. Indexamos la referencia y comprobamos el resultado final

El índice sobre `restauranteId` puede ayudar a buscar coincidencias en la colección de inspecciones. Varias inspecciones comparten el mismo identificador de restaurante, así que usamos un índice que permite valores repetidos.

```javascript
db.inspecciones.createIndex({ restauranteId: 1 })
```

Cruzamos las colecciones y contamos los elementos del array con `$size`. `$project` elige los campos que se muestran y `$sort` ordena el resultado por identificador.

```javascript
db.restaurantes.aggregate([
  unirInspecciones,
  {
    $project: {
      nombre: 1,
      total: { $size: "$inspecciones" }
    }
  },
  { $sort: { _id: 1 } }
])
```

| Restaurante | Total de inspecciones |
| --- | ---: |
| El Mirador | 3 |
| La Salina | 1 |
| El Faro | 0 |

### Comprueben que lo entendieron

1. ¿Por qué la referencia va en cada inspección? Indiquen el campo y qué valor guardaría una inspección nueva de La Salina.
2. ¿Por qué `inspecciones: []` era correcto para El Faro y señalaba un problema para El Mirador en el apartado 5?
3. ¿Qué diferencia hay entre lo que comprueba `$jsonSchema` y lo que descubre el cruce de inspecciones con restaurantes?

## Documentación

- [MongoDB · Modelar relaciones 1:N con referencias](https://www.mongodb.com/docs/v8.0/tutorial/model-referenced-one-to-many-relationships-between-documents/)
- [MongoDB · Consultar con $lookup](https://www.mongodb.com/docs/v8.0/reference/operator/aggregation/lookup/)
- [MongoDB · Modificar la validación de esquema](https://www.mongodb.com/docs/v8.0/core/schema-validation/update-schema-validation/)
