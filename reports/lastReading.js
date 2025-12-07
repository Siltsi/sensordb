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
            name: 1,
            lastReading: {
                value: 1,
                unit: 1,
                analysis: 1,
                timestamp: 1
            },
            owners: { name: 1 }
        }
    }
]);
