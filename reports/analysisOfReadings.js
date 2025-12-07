db.sensors.aggregate([
    {
        $lookup: {
            from: "readings",
            localField: "_id",
            foreignField: "sensorId",
            as: "readings"
        }
    },
    {
        $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "sensors",
            as: "owners"
        }
    },
    {
        $addFields: {
            lastReading: {
                $arrayElemAt: [
                    {
                        $sortArray: {
                            input: "$readings",
                            sortBy: { timestamp: -1 }
                        }
                    },
                    0
                ]
            }
        }
    },
    {
        $sort: {
            "lastReading.timestamp": -1
        }
    },
    {
        $project: {
            _id: 0,
            name: 1,
            owners: { name: 1 },
            lastReading: {
                value: 1,
                unit: 1,
                analysis: 1,
                timestamp: 1
            }
        }
    }
]);
