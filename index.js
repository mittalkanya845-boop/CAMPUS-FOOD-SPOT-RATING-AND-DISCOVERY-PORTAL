const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const foodSpotSeedData = [
  {
    name: 'Burger Roarz',
    category: 'Restaurant',
    location: 'D6, Star Building',
    distance: 0.2,
    foodType: 'Non-Veg',
    avgRating: 5.0,
    reviews: [
      { rating: 5, comment: 'Best burgers in the campus! Very juicy.' },
      { rating: 5, comment: 'Value for money and great taste.' }
    ]
  },
  {
    name: "Major Chang's",
    category: 'Restaurant',
    location: 'C1, Food Republic (FR)',
    distance: 0.5,
    foodType: 'Non-Veg',
    avgRating: 2.0,
    reviews: [
      { rating: 2, comment: 'Service is very slow, waited for 20 mins.' },
      { rating: 2, comment: 'Food was cold when served.' }
    ]
  },
  {
    name: 'Sip Sip Spot',
    category: 'Cafe',
    location: 'C1, Food Republic (FR)',
    distance: 0.3,
    foodType: 'Veg',
    avgRating: 4.0,
    reviews: [
      { rating: 4, comment: 'Amazing cold coffee! Perfect for summer.' },
      { rating: 4, comment: 'Nice place to sit and chill with friends.' }
    ]
  },
  {
    name: 'HR CAFE',
    category: 'Cafe',
    location: 'Block D1',
    distance: 0.4,
    foodType: 'Veg',
    avgRating: 4.3,
    reviews: [
      { rating: 5, comment: 'Great ambiance and quick service.' },
      { rating: 4, comment: 'The sandwiches are a must-try here.' }
    ]
  },
  {
    name: 'Lapinoz Pizza',
    category: 'Restaurant',
    location: 'D6, Star Building',
    distance: 0.6,
    foodType: 'Non-Veg',
    avgRating: 2.3,
    reviews: [
      { rating: 3, comment: 'Average taste, cheese quality could be better.' },
      { rating: 2, comment: 'Delivery took too long even for campus.' }
    ]
  },
  {
    name: 'Cheesy Munch',
    category: 'Restaurant',
    location: 'D6, Star Building',
    distance: 0.45,
    foodType: 'Veg',
    avgRating: 4.0,
    reviews: [
      { rating: 4, comment: 'Loads of cheese! Loved the garlic bread.' },
      { rating: 4, comment: 'Clean place and friendly staff.' }
    ]
  },
  {
    name: 'Adesh Campus Urban Cafe',
    category: 'Cafe',
    location: 'Near Adesh Campus',
    distance: 0.8,
    foodType: 'Veg',
    avgRating: 0.0,
    reviews: []
  }
];

function buildInMemoryState() {
  const spots = [];
  const reviews = [];

  foodSpotSeedData.forEach((seedSpot, spotIndex) => {
    const spotId = String(spotIndex + 1);
    const ratingCount = seedSpot.reviews.filter((review) => typeof review.rating === 'number').length;

    spots.push({
      _id: spotId,
      name: seedSpot.name,
      category: seedSpot.category,
      location: seedSpot.location,
      distance: seedSpot.distance,
      foodType: seedSpot.foodType,
      avgRating: seedSpot.avgRating,
      ratingCount
    });

    seedSpot.reviews.forEach((review, reviewIndex) => {
      reviews.push({
        spotId,
        rating: typeof review.rating === 'number' ? review.rating : null,
        comment: review.comment,
        timestamp: new Date(Date.now() - (spotIndex * 10 + reviewIndex) * 3600000)
      });
    });
  });

  return { spots, reviews };
}

const inMemoryState = buildInMemoryState();
let inMemorySpots = inMemoryState.spots;
let inMemoryReviews = inMemoryState.reviews;
let useMongoDB = false;

function roundToOneDecimal(value) {
  return Number(value.toFixed(1));
}

function enrichSpotsWithReviews(spots, reviews) {
  return spots.map((spot) => {
    const spotReviews = reviews
      .filter((review) => review.spotId.toString() === spot._id.toString())
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    const calculatedRatingCount = spotReviews.filter((review) => typeof review.rating === 'number').length;

    return {
      ...spot,
      reviewCount: spotReviews.length,
      ratingCount: typeof spot.ratingCount === 'number' ? spot.ratingCount : calculatedRatingCount,
      demoReviews: spotReviews.slice(0, 3).map((review) => ({
        rating: review.rating,
        comment: review.comment,
        timestamp: review.timestamp
      }))
    };
  });
}

// Schemas
const spotSchema = new mongoose.Schema({
  name: String,
  category: String,
  location: String,
  distance: Number,
  foodType: String,
  avgRating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 }
});

const reviewSchema = new mongoose.Schema({
  spotId: mongoose.Schema.Types.ObjectId,
  rating: { type: Number, default: null },
  comment: String,
  timestamp: { type: Date, default: Date.now }
});

const Spot = mongoose.model('Spot', spotSchema);
const Review = mongoose.model('Review', reviewSchema);

async function seedMongoWithFoodSpots() {
  const insertedSpots = await Spot.insertMany(
    foodSpotSeedData.map((seedSpot) => ({
      name: seedSpot.name,
      category: seedSpot.category,
      location: seedSpot.location,
      distance: seedSpot.distance,
      foodType: seedSpot.foodType,
      avgRating: seedSpot.avgRating,
      ratingCount: seedSpot.reviews.filter((review) => typeof review.rating === 'number').length
    }))
  );

  const reviewDocuments = [];

  insertedSpots.forEach((insertedSpot, spotIndex) => {
    foodSpotSeedData[spotIndex].reviews.forEach((review, reviewIndex) => {
      reviewDocuments.push({
        spotId: insertedSpot._id,
        rating: typeof review.rating === 'number' ? review.rating : null,
        comment: review.comment,
        timestamp: new Date(Date.now() - (spotIndex * 10 + reviewIndex) * 3600000)
      });
    });
  });

  if (reviewDocuments.length > 0) {
    await Review.insertMany(reviewDocuments);
  }
}

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/cu-rate').then(async () => {
  console.log('Connected to MongoDB');
  useMongoDB = true;

  const existingSpots = await Spot.find({}, { name: 1, distance: 1, foodType: 1 }).lean();
  const hasTargetDataset =
    existingSpots.length === foodSpotSeedData.length &&
    foodSpotSeedData.every((seedSpot) =>
      existingSpots.some(
        (dbSpot) =>
          dbSpot.name === seedSpot.name &&
          typeof dbSpot.distance === 'number' &&
          typeof dbSpot.foodType === 'string'
      )
    );

  if (!hasTargetDataset) {
    await Review.deleteMany({});
    await Spot.deleteMany({});
    await seedMongoWithFoodSpots();
    console.log('Campus food spots and demo reviews seeded');
  }
}).catch((err) => {
  console.error('MongoDB connection error:', err);
  console.log('Running in demo mode with in-memory data');
  useMongoDB = false;
});

// Routes
app.get('/api/spots', async (req, res) => {
  try {
    if (useMongoDB) {
      const spots = await Spot.find().lean();
      const reviews = await Review.find({
        spotId: { $in: spots.map((spot) => spot._id) }
      }).lean();

      return res.json(enrichSpotsWithReviews(spots, reviews));
    }

    return res.json(enrichSpotsWithReviews(inMemorySpots, inMemoryReviews));
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post('/api/reviews', async (req, res) => {
  try {
    const { spotId, rating, comment } = req.body;
    const normalizedSpotId = spotId?.toString();
    const normalizedComment = comment ? comment.toString().trim() : '';
    const hasRating = rating !== undefined && rating !== null && String(rating).trim() !== '';
    const numericRating = hasRating ? Number(rating) : null;

    if (!normalizedSpotId) {
      return res.status(400).json({ error: 'spotId is required' });
    }

    if (!hasRating && !normalizedComment) {
      return res.status(400).json({ error: 'Submit at least a rating or a review comment' });
    }

    if (hasRating && (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5)) {
      return res.status(400).json({ error: 'rating must be a number between 1 and 5' });
    }

    if (useMongoDB) {
      const spot = await Spot.findById(normalizedSpotId);
      if (!spot) {
        return res.status(404).json({ error: 'Spot not found' });
      }

      const review = new Review({
        spotId: spot._id,
        rating: hasRating ? numericRating : null,
        comment: normalizedComment
      });
      await review.save();

      if (hasRating) {
        const currentCount = Number(spot.ratingCount || 0);
        const currentTotal = Number(spot.avgRating || 0) * currentCount;
        const nextCount = currentCount + 1;
        const nextAvg = roundToOneDecimal((currentTotal + numericRating) / nextCount);

        spot.avgRating = nextAvg;
        spot.ratingCount = nextCount;
        await spot.save();
      }
    } else {
      const spot = inMemorySpots.find(
        (item) => item._id.toString() === normalizedSpotId.toString()
      );

      if (!spot) {
        return res.status(404).json({ error: 'Spot not found' });
      }

      inMemoryReviews.push({
        spotId: normalizedSpotId,
        rating: hasRating ? numericRating : null,
        comment: normalizedComment,
        timestamp: new Date()
      });

      if (hasRating) {
        const currentCount = Number(spot.ratingCount || 0);
        const currentTotal = Number(spot.avgRating || 0) * currentCount;
        const nextCount = currentCount + 1;
        const nextAvg = roundToOneDecimal((currentTotal + numericRating) / nextCount);

        spot.avgRating = nextAvg;
        spot.ratingCount = nextCount;
      }
    }

    return res.status(201).json({ message: 'Review submitted successfully' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});