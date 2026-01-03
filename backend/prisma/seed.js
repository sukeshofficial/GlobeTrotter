const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Start seeding ...');

    // Create a user if not exists (for assigning trips)
    let user = await prisma.user.findFirst({ where: { email: 'demo@example.com' } });
    if (!user) {
        // Only create if we can run hash, but since we don't have bcrypt imported here and to avoid dep issues,
        // we'll skip user creation or assume one exists/create simple. 
        // Ideally we should import bcrypt.
        // For now, let's look for ANY user or create a dummy one with a fake hash.
        user = await prisma.user.create({
            data: {
                first_name: 'Demo',
                last_name: 'User',
                email: 'demo@example.com',
                phone: '1234567890',
                city: 'Metropolis',
                country: 'World',
                password_hash: '$2b$10$EpOntpw.0.X/1/1/1/1/1/1/1/1/1/1/1/1/1/1/1/1/1/1/1', // Dummy hash
            }
        });
    }

    // Seed Places (Recommended)
    const places = [
        {
            name: 'Eiffel Tower',
            region: 'Paris',
            country: 'France',
            description: 'The Iron Lady.',
            rating: 4.8,
            imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg/800px-Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg'
        },
        {
            name: 'Colosseum',
            region: 'Rome',
            country: 'Italy',
            description: 'Gladiatorial arena.',
            rating: 4.7,
            imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Colosseo_2020.jpg/800px-Colosseo_2020.jpg'
        },
        {
            name: 'Statue of Liberty',
            region: 'New York',
            country: 'USA',
            description: 'Symbol of freedom.',
            rating: 4.6,
            imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Statue_of_Liberty_7.jpg/800px-Statue_of_Liberty_7.jpg'
        },
        {
            name: 'Taj Mahal',
            region: 'Agra',
            country: 'India',
            description: 'Mausoleum of love.',
            rating: 4.9,
            imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/800px-Taj_Mahal_%28Edited%29.jpeg'
        },
        {
            name: 'Machu Picchu',
            region: 'Cusco',
            country: 'Peru',
            description: 'Lost city of Incas.',
            rating: 4.9,
            imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Machu_Picchu%2C_Peru.jpg/800px-Machu_Picchu%2C_Peru.jpg'
        }
    ];

    for (const p of places) {
        await prisma.place.create({
            data: p
        });
    }

    // Seed Trips for the user
    const trips = [
        {
            userId: user.id,
            destination: 'Paris, France',
            startDate: new Date('2025-05-01'),
            endDate: new Date('2025-05-10'),
            budget: 2000
        },
        {
            userId: user.id,
            destination: 'Tokyo, Japan',
            startDate: new Date('2024-11-01'),
            endDate: new Date('2024-11-15'),
            budget: 3500
        },
        {
            userId: user.id,
            destination: 'Cancun, Mexico',
            startDate: new Date('2023-12-20'),
            endDate: new Date('2023-12-28'),
            budget: 1500
        }
    ];

    for (const t of trips) {
        await prisma.trip.create({
            data: t
        });
    }

    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
