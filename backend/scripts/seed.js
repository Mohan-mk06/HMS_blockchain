const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

// Models
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Lab = require('../models/Lab');
const Insurance = require('../models/Insurance');
const Government = require('../models/Government');

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/healthcare_blockchain');
        console.log('Connected to MongoDB for seeding...');

        const password = 'Password123';

        const users = [
            {
                name: 'Alice Patient',
                email: 'patient@demo.com',
                passwordHash: password, // Model will hash this
                role: 'patient',
                status: 'active'
            },
            {
                name: 'Dr. Smith',
                email: 'doctor@demo.com',
                passwordHash: password,
                role: 'doctor',
                status: 'active',
                approvalStatus: 'approved'
            },
            {
                name: 'Global Diagnostics',
                email: 'lab@demo.com',
                passwordHash: password,
                role: 'lab',
                status: 'active',
                approvalStatus: 'approved'
            },
            {
                name: 'Secure Insurance Co.',
                email: 'insurance@demo.com',
                passwordHash: password,
                role: 'insurance',
                status: 'active',
                approvalStatus: 'approved'
            },
            {
                name: 'System Administrator',
                email: 'admin@demo.com',
                passwordHash: password,
                role: 'admin',
                status: 'active'
            },
            {
                name: 'Health Ministry',
                email: 'government@demo.com',
                passwordHash: password,
                role: 'government',
                status: 'active'
            }
        ];

        for (const userData of users) {
            try {
                let user = await User.findOne({ email: userData.email });
                if (!user) {
                    user = await User.create(userData);
                    console.log(`Created user: ${user.email} (${user.role})`);

                    // Create profile based on role
                    if (user.role === 'patient') {
                        await Patient.create({
                            userId: user._id,
                            name: user.name,
                            email: user.email,
                            dateOfBirth: new Date('1990-01-01'),
                            gender: 'female',
                            bloodGroup: 'O+',
                            address: '123 Health Ave, Wellness City',
                            phone: '123-456-7890'
                        });
                    } else if (user.role === 'doctor') {
                        await Doctor.create({
                            userId: user._id,
                            name: user.name,
                            email: user.email,
                            licenseNumber: 'DOC12345',
                            specialization: 'Cardiology',
                            hospitals: ['City General Hospital'],
                            approvalStatus: 'approved'
                        });
                    } else if (user.role === 'lab') {
                        await Lab.create({
                            userId: user._id,
                            labName: user.name,
                            email: user.email,
                            labType: 'diagnostic',
                            licenseNumber: 'LAB98765',
                            address: '456 Lab Lane, Science District',
                            approvalStatus: 'approved',
                            phone: '555-0101'
                        });
                    } else if (user.role === 'insurance') {
                        await Insurance.create({
                            userId: user._id,
                            companyName: user.name,
                            email: user.email,
                            licenseNumber: 'INS54321',
                            address: '789 Finance Plaza, Corporate Square',
                            approvalStatus: 'approved',
                            phone: '555-0202'
                        });
                    } else if (user.role === 'government') {
                        await Government.create({
                            userId: user._id,
                            departmentName: 'Ministry of Health',
                            email: user.email,
                            region: 'National',
                            phone: '555-0303'
                        });
                    }
                    console.log(`- Created profile for ${user.role}`);
                } else {
                    console.log(`User ${user.email} already exists, skipping...`);
                }
            } catch (innerError) {
                console.error(`Error processing user ${userData.email}:`, innerError);
            }
        }

        console.log('Seeding procedure finished.');
        process.exit(0);
    } catch (error) {
        console.error('Fatal error seeding database:', error);
        process.exit(1);
    }
};

seedData();
