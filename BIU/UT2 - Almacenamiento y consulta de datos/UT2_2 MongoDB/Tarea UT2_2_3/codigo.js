const esquemaAlumnos = {
    $jsonSchema: {
        bsonType: "object",
        required: ["nombre", "nacimiento", "direccion", "anoEscolar", "asignaturas"],
        properties: {
            nombre: { bsonType: "string" },
            nacimiento: { bsonType: "date"},
            direccion: {
                bsonType: "object",
                required: ["calle", "codigoPostal", "ciudad"],
                properties: {
                    calle: { bsonType: "string" },
                    codigoPostal: { bsonType: "string" },
                    ciudad: { bsonType: "string" }
                }
            },
            anoEscolar: { bsonType: "int" },
            asignaturas: {
                bsonType: "array",
                items: { bsonType: "string" }
            }
        }
    }
};

db.createCollection("alumnos", {
    validator: esquemaAlumnos,
    validationLevel: "strict",
    validationAction: "error"
});

const esquemaAlumnosModificado = {
    $jsonSchema: {
        bsonType: "object",
        required: ["_id", "nombre", "nacimiento", "direccion", "anoEscolar", "asignaturas"],
        properties: {
            _id: { bsonType: "string"},
            nombre: { bsonType: "string" },
            nacimiento: { bsonType: "date"},
            direccion: {
                bsonType: "object",
                required: ["calle", "codigoPostal", "ciudad"],
                properties: {
                    calle: { bsonType: "string" },
                    codigoPostal: { bsonType: "string" },
                    ciudad: { bsonType: "string" }
                }
            },
            anoEscolar: { bsonType: "int" },
            asignaturas: {
                bsonType: "array",
                items: { bsonType: "string" }
            }
        }
    }
};

db.runCommand({
    collMod: "alumnos",
    validator: esquemaAlumnosModificado,
    validationLevel: "strict",
    validationAction: "error"
});

const esquemaAlumnos3a = {
    $jsonSchema: {
        bsonType: "object",
        required: ["_id", "nombre", "nacimiento", "direccion", "anoEscolar", "asignaturas"],
        properties: {
            _id: { bsonType: "string"},
            nombre: { bsonType: "string" },
            nacimiento: { bsonType: "date"},
            direccion: {
                bsonType: "object",
                required: ["calle", "codigoPostal", "ciudad"],
                properties: {
                    calle: { bsonType: "string" },
                    codigoPostal: { bsonType: "string" },
                    ciudad: { bsonType: "string" }
                }
            },
            anoEscolar: { bsonType: "int" },
            asignaturas: {
                bsonType: "array",
                items: { bsonType: "string" }
            },
            modulos: {
                bsonType: "array",
                items: { bsonType: "string" }
            }
        }
    }
};

db.runCommand({
    collMod: "alumnos",
    validator: esquemaAlumnos3a,
    validationLevel: "strict",
    validationAction: "error"
});

// 1. Obtenemos todos los IDs existentes en la colección "modulos" y los guardamos en un Set para búsqueda instantánea
const modulosValidos = new Set(
  db.modulos.find({}, { _id: 1 }).map(doc => doc._id)
);

const operacionesBulk = [];

// 2. Recorremos los documentos de "alumnos" que tengan el array "asignaturas"
db.alumnos.find({ asignaturas: { $exists: true, $type: "array" } }).forEach(alumno => {
  
  // Filtramos las asignaturas del alumno que coinciden con un _id válido en "modulos"
  const modulosAInsertar = alumno.asignaturas.filter(asig => modulosValidos.has(asig));

  // 3. Si hay coincidencias, preparamos la actualización
  if (modulosAInsertar.length > 0) {
    operacionesBulk.push({
      updateOne: {
        filter: { _id: alumno._id },
        // $addToSet + $each añade los elementos al array "modulos" evitando duplicados
        update: { 
          $addToSet: { 
            modulos: { $each: modulosAInsertar } 
          } 
        }
      }
    });
  }
});

// 4. Ejecutamos todas las actualizaciones de golpe si hay cambios que hacer
if (operacionesBulk.length > 0) {
  const resultado = db.alumnos.bulkWrite(operacionesBulk);
  print(`Proceso finalizado. Documentos modificados: ${resultado.modifiedCount}`);
} else {
  print("No se encontraron coincidencias para actualizar.");
}

// Script quitar duplicados

db.alumnos.updateMany(
  { modulos: { $exists: true, $type: "array" } },
  [{ $set: { modulos: { $setUnion: ["$modulos", []] } } }]
);

// 3c

const esquemaAlumnos3c = {
    $jsonSchema: {
        bsonType: "object",
        required: ["_id", "nombre", "nacimiento", "direccion", "anoEscolar", "asignaturas"],
        properties: {
            _id: { bsonType: "string" },
            nombre: { bsonType: "string" },
            nacimiento: { bsonType: "date" },
            direccion: {
                bsonType: "object",
                required: ["calle", "codigoPostal", "ciudad"],
                properties: {
                    calle: { bsonType: "string" },
                    codigoPostal: { bsonType: "string" },
                    ciudad: { bsonType: "string" }
                }
            },
            anoEscolar: { bsonType: "int" },
            asignaturas: {
                bsonType: "array",
                items: { bsonType: "string" }
            },
            modulos: {
                bsonType: "array",
                uniqueItems: true,
                items: { bsonType: "string" }
            }
        }
    }
};

db.runCommand({
    collMod: "alumnos",
    validator: esquemaAlumnos3c,
    validationLevel: "strict",
    validationAction: "error"
});


db.alumnos.updateOne(
    {}, 
    { $push: { modulos: 123 } }
);

////////////////////////////////////////////////////////////////////////////////

const esquemaModulos = {
    $jsonSchema: {
        bsonType: "object",
        required: ["nombre", "dificultad", "matriculados"],
        properties: {
            nombre: {
                bsonType: "object",
                required: ["acronimo", "nombreCompleto"],
                properties: {
                    acronimo: { bsonType: "string" },
                    nombreCompleto: { bsonType: "string" },
                }
            },
            dificultad: {
                bsonType: "string",
                enum: ["baja", "media", "alta"],
            },
            matriculados: { bsonType: "int" }
        }
    }
};

db.createCollection("modulos", {
    validator: esquemaModulos,
    validationLevel: "strict",
    validationAction: "error"
});


const esquemaModulosModificado = {
    $jsonSchema: {
        bsonType: "object",
        required: ["_id", "nombre", "dificultad", "matriculados"],
        properties: {
            _id: { bsonType: "string"},
            nombre: {
                bsonType: "object",
                required: ["acronimo", "nombreCompleto"],
                properties: {
                    acronimo: { bsonType: "string" },
                    nombreCompleto: { bsonType: "string" },
                }
            },
            dificultad: {
                bsonType: "string",
                enum: ["baja", "media", "alta"],
            },
            matriculados: { bsonType: "int" }
        }
    }
};

db.runCommand({
    collMod: "modulos",
    validator: esquemaModulosModificado,
    validationLevel: "strict",
    validationAction: "error"
});

db.modulos.createIndex({ "nombre.acronimo": 1 }, { unique: true })



//  Migración

// ==========================================
// 1. MIGRACIÓN DE ALUMNOS (alumnos_origen -> alumnos)
// ==========================================
let contadorAlumnos = 1;

db.alumnos_origen.find().forEach(doc => {
  const nuevoId = "ALU-" + String(contadorAlumnos).padStart(4, "0");

  // Normaliza 'asignaturas':
  // - Si no existe -> []
  // - Si es ["MIA", ...] -> lo deja igual
  // - Si es [{"nombre": "MIA"}, ...] -> extrae el string de .nombre
  let asignaturasNorm = [];
  if (Array.isArray(doc.asignaturas)) {
    asignaturasNorm = doc.asignaturas.map(item =>
      (typeof item === "object" && item !== null && item.nombre)
        ? String(item.nombre)
        : String(item)
    );
  }

  const alumnoValido = {
    _id: nuevoId,
    nombre: String(doc.nombre),
    nacimiento: doc.nacimiento instanceof Date ? doc.nacimiento : new Date(doc.nacimiento),
    direccion: {
      calle: String(doc.direccion.calle),
      codigoPostal: String(doc.direccion.codigoPostal), // Convierte 35500 -> "35500"
      ciudad: String(doc.direccion.ciudad)
    },
    anoEscolar: Int32(doc.anoEscolar),
    asignaturas: asignaturasNorm
  };

  db.alumnos.insertOne(alumnoValido);
  contadorAlumnos++;
});

print("Total alumnos migrados: " + (contadorAlumnos - 1));


// ==========================================
// 2. MIGRACIÓN DE MÓDULOS (modulos_origen -> modulos)
// ==========================================
let contadorModulos = 0;

db.modulos_origen.find().forEach(doc => {
  let acronimoFinal = "";
  let nombreCompletoFinal = "";

  // Caso A: nombre es un objeto { acronimo: "MIA", nombreCompleto: "Modelos de IA" }
  if (typeof doc.nombre === "object" && doc.nombre !== null) {
    acronimoFinal = String(doc.nombre.acronimo || doc.nombre.nombreCompleto).trim();
    nombreCompletoFinal = String(doc.nombre.nombreCompleto || doc.nombre.acronimo).trim();
  } 
  // Caso B: nombre es un string directo ("BIU", "SPS", "PIA")
  else {
    acronimoFinal = String(doc.nombre).trim();
    nombreCompletoFinal = String(doc.nombre).trim();
  }

  const moduloValido = {
    _id: acronimoFinal,
    nombre: {
      acronimo: acronimoFinal,
      nombreCompleto: nombreCompletoFinal
    },
    dificultad: String(doc.dificultad).toLowerCase().trim(),
    matriculados: Int32(doc.matriculados)
  };

  db.modulos.insertOne(moduloValido);
  contadorModulos++;
});

print("Total módulos migrados: " + contadorModulos);

// 4 //

// db.alumnos.aggregate([
//   {
//     $match: {
//       _id: "ALU-0003"
//     }
//   },
//   {
//     $lookup: {
//       from: "modulos",
//       localField: "modulos",
//       foreignField: "_id",
//       as: "modulosAlumno"
//     }
//   },
//   {
//     $project: {
//       _id: 0,
//       idAlumno: "$_id",
//       modulos: "$modulos",
//       nombresCompletos: "$modulosAlumno.nombre.nombreCompleto"
//     }
//   }
// ]);

db.alumnos.aggregate([
  {
    $match: {
      _id: "ALU-0003"
    }
  },
  {
    $lookup: {
      from: "modulos",
      localField: "modulos",
      foreignField: "_id",
      as: "modulosAlumno"
    }
  },
  {
    $project: {
      _id: 0,
      idAlumno: "$_id",
      modulos: "$modulosAlumno.nombre.nombreCompleto"
    }
  }
]);

db.modulos.aggregate([
  {
    $match: {
      _id: "MIA"
    }
  },
  {
    $lookup: {
      from: "alumnos",
      localField: "_id",
      foreignField: "modulos",
      as: "alumnosMatriculados"
    }
  },
  {
    $project: {
      _id: 1,
      nombreModulo: "$nombre.nombreCompleto",
      alumnosIds: "$alumnosMatriculados._id"
    }
  }
]);

// c //

db.alumnos.updateOne(
  { _id: "ALU-0003" },
  { $addToSet: { modulos: "INVENTADO" } }
);

db.alumnos.aggregate([
  {
    $lookup: {
      from: "modulos",
      localField: "modulos",
      foreignField: "_id",
      as: "modulosEncontrados"
    }
  },
  {
    $project: {
      _id: 1,
      nombre: 1,
      referenciasRotas: {
        $setDifference: ["$modulos", "$modulosEncontrados._id"]
      }
    }
  },
  {
    $match: {
      "referenciasRotas.0": { $exists: true }
    }
  }
]);

db.alumnos.updateOne(
  { _id: "ALU-0003" },
  { $pull: { modulos: "INVENTADO" } }
);

mongoexport --db=tarea3 --collection=alumnos --out=alumnos_resuelto.json --jsonArray --pretty

mongoexport --db=tarea3 --collection=modulos --out=modulos_resuelto.json --jsonArray --pretty
