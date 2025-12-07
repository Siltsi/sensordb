db.readings.aggregate([
    { $sort: { timestamp: -1 } },
    {
        $group: {
            _id: "$sensorId",
            lastReading: { $first: "$$ROOT" }
        }
    },
    {
        $lookup: {
            from: "sensors",
            localField: "_id",
            foreignField: "_id",
            as: "sensor"
        }
    },
    { $unwind: "$sensor" },
    {
        $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "sensors",
            as: "owners"
        }
    },
    {
        $project: {
            _id: 0,
            sensor: { 
                name: 1, 
                type: 1
            },
            lastReading: {
                value: 1, 
                unit: 1, 
                timestamp: 1 
            },
            owners: { name: 1 }
        }
    }
]);
