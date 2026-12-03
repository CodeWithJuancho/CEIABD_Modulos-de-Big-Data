const esquemaRestaurantes = {
    $jsonSchema: {
        bsonType: "object",
        required: ["address", "borough", "cuisine", "grades", "name", "restaurant_id"],
        properties: {
            address: {
                bsonType: "object",
                required: ["building", "coord", "street", "zipcode"],
                properties: {
                    building: { bsonType: "string" },
                    coord: {
                        bsonType: "array",
                        oneOf: [
                            { maxItems: 0 },
                            { minItems: 2, maxItems: 2 }
                        ],
                        items: { bsonType: "double" }
                    },
                    street: { bsonType: "string" },
                    zipcode: {
                        bsonType: "string",
                        pattern: "^([0-9]{5})?$"
                    }
                }
            },
            borough: { bsonType: "string" },
            cuisine: { bsonType: "string" },
            grades: {
                bsonType: "array",
                items: {
                    bsonType: "object",
                    required: ["date", "grade", "score"],
                    properties: {
                        date: { bsonType: "date" },
                        grade: { bsonType: "string" },
                        score: { bsonType: ["int", "null"] }
                    }
                }
            },
            name: { bsonType: "string" },
            restaurant_id: { bsonType: "string" }
        }
    }
};

db.runCommand({
    collMod: "restaurantes",
    validator: esquemaRestaurantes,
    validationLevel: "strict",
    validationAction: "error"
});


db.restaurantes.insertOne({
  address: {
    building: "123",
    coord: [-73.9857, 40.7484],
    street: "Main Street",
    zipcode: "10001"
  },
  borough: "Manhattan",
  cuisine: "Spanish",
  grades: [
    {
      date: new Date("2025-05-10T00:00:00Z"),
      grade: "A",
      score: null
    }
  ],
  name: "Valid Test Restaurant",
  restaurant_id: "99999999"
})



db.restaurantes.insertOne({
  address: {
    building: "123",
    coord: [],
    street: "Main Street",
    zipcode: ""
  },
  borough: "Manhattan",
  // Falta "cuisine"
  grades: [],
  name: "Restaurant Without Cuisine",
  restaurant_id: "99999998"
})




db.restaurantes.insertOne({
  address: {
    building: "123",
    coord: [],
    street: "Main Street",
    zipcode: "10001"
  },
  borough: "Manhattan",
  cuisine: "Italian",
  grades: [
    {
      date: new Date("2025-05-10T00:00:00Z"),
      grade: "A",
      score: "ten"
    }
  ],
  name: "Wrong Type Restaurant",
  restaurant_id: "99999997"
})


