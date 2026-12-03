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
