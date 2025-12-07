db.users.aggregate([
    {
        $lookup: {
            from: "sensors",
            localField: "sensors",
            foreignField: "_id",
            as: "managedSensors"
        }
    },
    {
        $project: {
            _id: 0,
            name: 1,
            managedSensors: {
                name: 1,
                type: 1,
                manufacturer: 1,
                info: 1,
                location: 1,
                _id: 1
            }
        }
    }
]);
