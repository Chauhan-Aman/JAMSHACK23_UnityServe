const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectToMongo = require('./db');
const User = require('./models/User');
const Product = require('./models/Product');

const makeCardImage = (title, subtitle, accentColor, bgStart, bgEnd) => {
    const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeSub = subtitle.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgStart}"/>
      <stop offset="100%" stop-color="${bgEnd}"/>
    </linearGradient>
  </defs>
  <rect width="640" height="400" fill="url(#g)"/>
  <circle cx="530" cy="85" r="110" fill="${accentColor}" opacity="0.16"/>
  <circle cx="110" cy="330" r="130" fill="${accentColor}" opacity="0.12"/>
  <rect x="44" y="44" width="552" height="312" rx="22" fill="#0d131a" fill-opacity="0.72" stroke="${accentColor}" stroke-opacity="0.45" stroke-width="2"/>
  <rect x="74" y="80" width="120" height="30" rx="15" fill="${accentColor}" fill-opacity="0.22" stroke="${accentColor}" stroke-opacity="0.6"/>
  <text x="134" y="100" text-anchor="middle" fill="${accentColor}" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700">${safeSub}</text>
  <text x="74" y="195" fill="#f3f6fa" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700">${safeTitle}</text>
  <text x="74" y="238" fill="#9aa7b8" font-family="Segoe UI, Arial, sans-serif" font-size="18">UnityServe Verified Campus Listing</text>
  <line x1="74" y1="286" x2="566" y2="286" stroke="#ffffff" stroke-opacity="0.1"/>
  <text x="74" y="320" fill="#72b044" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="600">Direct Peer Pickup · Zero Commission</text>
</svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const DEMO_USERS = [
    {
        name: 'Riya Sharma',
        college: 'DTU',
        email: 'demo.student@dtu.ac.in',
        password: 'demo12345'
    },
    {
        name: 'Rohan Mehta',
        college: 'IIT Delhi',
        email: 'rohan.mehta@iitd.ac.in',
        password: 'demo12345'
    },
    {
        name: 'Ananya Verma',
        college: 'NSUT',
        email: 'ananya.verma@nsut.ac.in',
        password: 'demo12345'
    }
];

const buildDummyProducts = (userByEmail) => {
    const now = Date.now();
    const daysAgo = (d) => new Date(now - d * 24 * 60 * 60 * 1000);

    return [
        {
            user: userByEmail['demo.student@dtu.ac.in']._id,
            Product_Name: 'Casio fx-991EX Scientific Calculator',
            Description: 'Non-programmable engineering calculator in clean condition with slide cover. Ideal for semester exams.',
            image: makeCardImage('Casio fx-991EX', 'CALCULATOR', '#22c55e', '#0f1f17', '#0b1016'),
            Options: 'SELL',
            Owner_Name: 'Riya Sharma',
            College: 'DTU',
            Phone: 9811223344,
            Email: 'demo.student@dtu.ac.in',
            Instagram: 'riya_dtu',
            Address: 'DTU Main Canteen / OAT',
            Amount: '750',
            status: 'AVAILABLE',
            date: daysAgo(0)
        },
        {
            user: userByEmail['demo.student@dtu.ac.in']._id,
            Product_Name: 'Introduction to Algorithms (CLRS 4th Ed)',
            Description: 'Minimal pencil markings, no torn pages. Great condition for DSA and Algorithms prep.',
            image: makeCardImage('CLRS Algorithms 4th Ed', 'TEXTBOOK', '#22c55e', '#10241b', '#0b0f14'),
            Options: 'SELL',
            Owner_Name: 'Riya Sharma',
            College: 'DTU',
            Phone: 9811223344,
            Email: 'demo.student@dtu.ac.in',
            Instagram: 'riya_dtu',
            Address: 'DTU Central Library Gate',
            Amount: '600',
            status: 'AVAILABLE',
            date: daysAgo(1)
        },
        {
            user: userByEmail['rohan.mehta@iitd.ac.in']._id,
            Product_Name: 'Logitech MX Master 3S Wireless Mouse',
            Description: '8 months old, USB-C receiver and box included. Quiet clicks and multi-device pairing.',
            image: makeCardImage('Logitech MX Master 3S', 'ELECTRONICS', '#22c55e', '#142029', '#0b0f14'),
            Options: 'SELL',
            Owner_Name: 'Rohan Mehta',
            College: 'IIT Delhi',
            Phone: 9822334455,
            Email: 'rohan.mehta@iitd.ac.in',
            Instagram: 'rohan_iitd',
            Address: 'Jwalamukhi Hostel Reception',
            Amount: '4200',
            status: 'AVAILABLE',
            date: daysAgo(2)
        },
        {
            user: userByEmail['ananya.verma@nsut.ac.in']._id,
            Product_Name: 'LED Study Desk Lamp & USB Fan',
            Description: '3 brightness levels with rechargeable battery. Already handed off to a junior.',
            image: makeCardImage('LED Study Desk Lamp', 'HOSTEL GEAR', '#94a3b8', '#181e26', '#0b0f14'),
            Options: 'SELL',
            Owner_Name: 'Ananya Verma',
            College: 'NSUT',
            Phone: 9833445566,
            Email: 'ananya.verma@nsut.ac.in',
            Instagram: '',
            Address: 'NSUT Student Activity Center',
            Amount: '450',
            status: 'COMPLETED',
            date: daysAgo(4)
        },
        {
            user: userByEmail['demo.student@dtu.ac.in']._id,
            Product_Name: 'Engineering Mini Drafter & Board',
            Description: 'Available for full semester rental for 1st-year Engineering Graphics labs. Smooth joints.',
            image: makeCardImage('Mini Drafter + Board', 'RENTAL GEAR', '#38bdf8', '#0d1e2b', '#0b0f14'),
            Options: 'RENT',
            Owner_Name: 'Riya Sharma',
            College: 'DTU',
            Phone: 9811223344,
            Email: 'demo.student@dtu.ac.in',
            Instagram: 'riya_dtu',
            Address: 'Mechanical Block Porch, DTU',
            Amount: '150',
            status: 'AVAILABLE',
            date: daysAgo(1)
        },
        {
            user: userByEmail['rohan.mehta@iitd.ac.in']._id,
            Product_Name: 'Chemistry Lab Coat (M) + Goggles',
            Description: 'Freshly laundered cotton lab coat with protective lab goggles for semester practicals.',
            image: makeCardImage('Lab Coat + Goggles', 'LAB RENTAL', '#38bdf8', '#0f202c', '#0b0f14'),
            Options: 'RENT',
            Owner_Name: 'Rohan Mehta',
            College: 'IIT Delhi',
            Phone: 9822334455,
            Email: 'rohan.mehta@iitd.ac.in',
            Instagram: 'rohan_iitd',
            Address: 'Lecture Hall Complex Foyer',
            Amount: '100',
            status: 'AVAILABLE',
            date: daysAgo(2)
        },
        {
            user: userByEmail['ananya.verma@nsut.ac.in']._id,
            Product_Name: 'Hero Sprint Campus Bicycle',
            Description: 'Single-speed campus cycle with cable lock and front basket. Renting out during internship sem.',
            image: makeCardImage('Hero Sprint Bicycle', 'MOBILITY RENT', '#38bdf8', '#112230', '#0b0f14'),
            Options: 'RENT',
            Owner_Name: 'Ananya Verma',
            College: 'NSUT',
            Phone: 9833445566,
            Email: 'ananya.verma@nsut.ac.in',
            Instagram: '',
            Address: 'NSUT Girls Hostel Gate',
            Amount: '900',
            status: 'AVAILABLE',
            date: daysAgo(3)
        },
        {
            user: userByEmail['demo.student@dtu.ac.in']._id,
            Product_Name: 'GATE CSE Handwritten Notes & PYQs',
            Description: 'Complete OS, DBMS, CN, and COA spiral-bound notes free to pick up for exam prep.',
            image: makeCardImage('GATE CSE Spiral Notes', 'FREE DONATION', '#f59e0b', '#261b0c', '#0b0f14'),
            Options: 'DONATE',
            Owner_Name: 'Riya Sharma',
            College: 'DTU',
            Phone: 9811223344,
            Email: 'demo.student@dtu.ac.in',
            Instagram: 'riya_dtu',
            Address: 'Aryabhatta Hostel Common Room',
            Amount: '0',
            status: 'AVAILABLE',
            date: daysAgo(0)
        },
        {
            user: userByEmail['rohan.mehta@iitd.ac.in']._id,
            Product_Name: 'Pack of 6 Unused A4 Graph Books',
            Description: 'Extra spiral registers and graph sheets left over from last semester. Happy to donate.',
            image: makeCardImage('A4 Graph Registers (6x)', 'FREE DONATION', '#f59e0b', '#281d0e', '#0b0f14'),
            Options: 'DONATE',
            Owner_Name: 'Rohan Mehta',
            College: 'IIT Delhi',
            Phone: 9822334455,
            Email: 'rohan.mehta@iitd.ac.in',
            Instagram: 'rohan_iitd',
            Address: 'Central Library Steps',
            Amount: '0',
            status: 'AVAILABLE',
            date: daysAgo(5)
        },
        {
            user: userByEmail['demo.student@dtu.ac.in']._id,
            Product_Name: 'Need Arduino Uno + Jumper Kit',
            Description: 'Looking to borrow or buy an Arduino Uno R3 with breadboard & M-M jumper wires for hackathon.',
            image: makeCardImage('Arduino Uno Starter Kit', 'CAMPUS REQUEST', '#a78bfa', '#1c152e', '#0b0f14'),
            Options: 'REQUEST',
            Owner_Name: 'Riya Sharma',
            College: 'DTU',
            Phone: 9811223344,
            Email: 'demo.student@dtu.ac.in',
            Instagram: 'riya_dtu',
            Address: 'ECE Lab Block, DTU',
            Amount: '0',
            status: 'AVAILABLE',
            date: daysAgo(1)
        },
        {
            user: userByEmail['ananya.verma@nsut.ac.in']._id,
            Product_Name: 'Need USB-C to HDMI Adapter Today',
            Description: 'Need a Type-C to HDMI dongle for minor project evaluation tomorrow afternoon.',
            image: makeCardImage('USB-C to HDMI Adapter', 'URGENT REQUEST', '#a78bfa', '#1f1733', '#0b0f14'),
            Options: 'REQUEST',
            Owner_Name: 'Ananya Verma',
            College: 'NSUT',
            Phone: 9833445566,
            Email: 'ananya.verma@nsut.ac.in',
            Instagram: '',
            Address: 'Admin Block Auditorium, NSUT',
            Amount: '0',
            status: 'AVAILABLE',
            date: daysAgo(0)
        }
    ];
};

const runSeed = async () => {
    await connectToMongo();
    if (mongoose.connection.readyState !== 1) {
        console.error('Could not connect to MongoDB. Aborting seed.');
        process.exit(1);
    }

    const userByEmail = {};
    for (const demoUser of DEMO_USERS) {
        let user = await User.findOne({ email: demoUser.email });
        if (!user) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(demoUser.password, salt);
            user = await User.create({
                name: demoUser.name,
                college: demoUser.college,
                email: demoUser.email,
                password: hashedPassword
            });
            console.log(`Created demo user: ${demoUser.email}`);
        }
        userByEmail[demoUser.email] = user;
    }

    const dummyProducts = buildDummyProducts(userByEmail);
    let inserted = 0;
    for (const item of dummyProducts) {
        const exists = await Product.findOne({
            Product_Name: item.Product_Name,
            Email: item.Email
        });
        if (!exists) {
            await Product.create(item);
            inserted += 1;
        }
    }

    console.log(`Seed complete: ${inserted} new dummy products inserted (${dummyProducts.length} total seed templates).`);
    await mongoose.disconnect();
};

runSeed().catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
});
