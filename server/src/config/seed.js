require('dotenv').config()
const mongoose = require('mongoose')
const Category = require('../models/Category.model')

const categories = [
  {
    name: 'Cleaning',
    slug: 'cleaning',
    defaultPrice: 200,
    priceUnit: 'hour',
    icon: '🧹'
  },
  {
    name: 'Gardening',
    slug: 'gardening',
    defaultPrice: 400,
    priceUnit: 'hour',
    icon: '🌿'
  },
  {
    name: 'Painting',
    slug: 'painting',
    defaultPrice: 0,
    priceUnit: 'negotiable',
    icon: '🎨'
  },
  {
    name: 'Plumbing',
    slug: 'plumbing',
    defaultPrice: 0,
    priceUnit: 'negotiable',
    icon: '🔧'
  },
  {
    name: 'Electrical',
    slug: 'electrical',
    defaultPrice: 0,
    priceUnit: 'negotiable',
    icon: '⚡'
  },
  {
    name: 'Helper',
    slug: 'helper',
    defaultPrice: 350,
    priceUnit: 'hour',
    icon: '🙋'
  }
]

const seedCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('MongoDB Connected')

    // Delete existing categories
    await Category.deleteMany({})
    console.log('Cleared existing categories')

    // Insert new ones
    const inserted = await Category.insertMany(categories)
    console.log(`✅ ${inserted.length} categories seeded successfully`)

    inserted.forEach(c => {
      console.log(`   - ${c.icon} ${c.name} (${c.priceUnit === 'negotiable' ? 'Negotiable' : '₹' + c.defaultPrice + '/' + c.priceUnit})`)
    })

    process.exit(0)
  } catch (error) {
    console.error('Seed failed:', error.message)
    process.exit(1)
  }
}

seedCategories()