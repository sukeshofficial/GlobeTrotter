const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getTripSummary = async (req, res) => {
    try {
        const userId = Number(req.query.userId);

        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        // Fetch recent trips (limit 3)
        const recentTrips = await prisma.trip.findMany({
            where: { userId: userId },
            orderBy: { createdAt: 'desc' },
            take: 3,
        });

        // Fetch recommended places (limit 5)
        const recommendedPlaces = await prisma.place.findMany({
            take: 5,
            orderBy: { rating: 'desc' },
        });

        // Budget highlights
        const totalBudget = recentTrips.reduce((acc, trip) => acc + (trip.budget || 0), 0);

        res.json({
            recentTrips,
            recommendedPlaces,
            budgetStats: {
                totalAllocated: totalBudget,
                tripCount: recentTrips.length
            }
        });

    } catch (error) {
        console.error('Get Trip Summary Error:', error);
        res.status(500).json({ error: 'Failed to fetch trip summary' });
    }
};

// Get User Trips with Status and Pagination (Feature 3)
const getUserTrips = async (req, res) => {
    try {
        const { userId } = req.query;
        const status = req.query.status; // ongoing, upcoming, completed, or undefined (all)
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        if (!userId) {
            return res.status(400).json({ error: 'userId is required' });
        }

        // Fetch all trips for user
        const allTrips = await prisma.trip.findMany({
            where: { userId: Number(userId) },
            include: {
                stops: {
                    orderBy: { sequence: 'asc' }
                }
            },
            orderBy: { startDate: 'desc' }
        });

        // Derive status for each trip
        const now = new Date();
        const tripsWithStatus = allTrips.map(trip => {
            const start = new Date(trip.startDate);
            const end = trip.endDate ? new Date(trip.endDate) : start;

            let tripStatus;
            if (now < start) {
                tripStatus = 'upcoming';
            } else if (now > end) {
                tripStatus = 'completed';
            } else {
                tripStatus = 'ongoing';
            }

            return { ...trip, status: tripStatus };
        });

        // Filter by status if provided
        let filteredTrips = tripsWithStatus;
        if (status && ['ongoing', 'upcoming', 'completed'].includes(status)) {
            filteredTrips = tripsWithStatus.filter(t => t.status === status);
        }

        // Pagination
        const total = filteredTrips.length;
        const paginatedTrips = filteredTrips.slice(skip, skip + limit);

        res.json({
            trips: paginatedTrips,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get User Trips Error:', error);
        res.status(500).json({ error: 'Failed to fetch trips' });
    }
};

module.exports = { getTripSummary, getUserTrips };
