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
        $match: {
            "readings.timestamp": {
                $gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
            }
        }
    },
    {
        $project: {
            name: 1,
            type: 1,
            location: 1,
            _id: 1
        }
    }
]);
