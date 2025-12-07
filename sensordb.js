import mongoose, { Schema } from 'mongoose';
import { fakerFI } from '@faker-js/faker';

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/sensors')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));


// Define Schemas and Models

const sensorSchema = new Schema({
    name: { type: String, required: true },
    type: { type: String, required: true },
    location: { type: String, required: true },
    manufacturer: { type: String, required: true },
    info: String
});

const Sensor = mongoose.model('Sensor', sensorSchema);

const userSchema = new Schema({
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    token: { type: String, required: true, unique: true },
    sensors: [{ type: mongoose.Types.ObjectId, ref: 'Sensor' }]
});

const User = mongoose.model('User', userSchema);

const readingSchema = new Schema({
    sensorId: { type: mongoose.Types.ObjectId,
                ref: 'Sensor', required: true },
    value: { type: Number, required: true },
    unit: { type: String, required: true },
    analysis: String,
    timestamp: { type: Date, required: true }
});

const Reading = mongoose.model('Reading', readingSchema);


// sensor types, units, value ranges, analysis samples and brands

const sensorTypes = [
    'Lämpötila',
    'Kosteus',
    'Ilmanlaatu',
    'Paine',
];

const unitsForTypes = {
    'Lämpötila': '°C',
    'Kosteus': '%',
    'Ilmanlaatu': 'AQI',
    'Paine': 'hPa',
};

const rangesForTypes = {
    'Lämpötila': { min: -20, max: 40 },
    'Kosteus': { min: 0, max: 100 },
    'Ilmanlaatu': { min: 0, max: 500 },
    'Paine': { min: 950, max: 1050 },
};

const analysisSamples = [
    'Normaali arvo',
    'Korkea arvo',
    'Matala arvo',
];

const brandNames = [
    'SenTech',
    'DataSense',
    'Sensorix',
    'RealSense',
    'EnviroTrack',
];


// Generate sample data if collections are empty
( async () => {
    if (await Sensor.countDocuments() === 0) {
        console.log('Generating sample sensors...');

        for (let i = 1; i <= 20; i++) {
            const sensorType = fakerFI.helpers.arrayElement(sensorTypes);

            await Sensor.create({
                name: `SEN${fakerFI.number.int({ min: 1, max: 999 })
                            .toString().padStart(3, '0')}`,
                type: sensorType,
                location: fakerFI.location.city(),
                manufacturer: fakerFI.helpers.arrayElement(brandNames),
                info: `${fakerFI.word.adjective()} ${sensorType.toLowerCase()}-anturi`
            });
        }
        console.log('Sample sensors generated.');
    }

    if (await User.countDocuments() === 0) {
        console.log('Generating sample users...');
        const allSensors = await Sensor.find();
        
        for (let i = 1; i <= 20; i++) {
            const firstName = fakerFI.person.firstName();
            const lastName = fakerFI.person.lastName();
            const sensorCount = fakerFI.number.int({ min: 1, max: 5 });
            const userSensors = fakerFI.helpers.arrayElements(allSensors, sensorCount).map(s => s._id);

            await User.create({
                name: `${firstName} ${lastName}`,
                username: fakerFI.internet.username({ firstName, lastName }),
                password: fakerFI.internet.password(),
                token: fakerFI.string.alphanumeric(16),
                sensors: userSensors
            });
        }
        console.log('Sample users generated.');
    }

    if (await Reading.countDocuments() === 0) {
        console.log('Generating sample readings...');
        const allSensors = await Sensor.find();

        for (let i = 1; i <= 100; i++) {
            const sensor = fakerFI.helpers.arrayElement(allSensors);
            const range = rangesForTypes[sensor.type];

            await Reading.create({
                sensorId: sensor._id,
                value: fakerFI.number.float({ 
                    min: range.min, 
                    max: range.max, 
                    precision: 0.1
                }),
                unit: unitsForTypes[sensor.type],
                analysis: fakerFI.helpers.arrayElement(analysisSamples),
                timestamp: fakerFI.date.recent({ days: 10 })
            });
        }
        console.log('Sample readings generated.');
    }
    console.log('Sample data generation complete.');
    await mongoose.connection.close();
})();
