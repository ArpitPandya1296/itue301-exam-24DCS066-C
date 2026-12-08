require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const connectDB = require("../config/db");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");

const SEED_HUBS = [
  {
    name: "Ahmedabad Central Hub",
    city: "Ahmedabad",
    pincode: "380001",
    isOperational: true
  },
  {
    name: "Surat Distribution Hub",
    city: "Surat",
    pincode: "395003",
    isOperational: true
  },
  {
    name: "Vadodara Regional Hub",
    city: "Vadodara",
    pincode: "390001",
    isOperational: false
  }
];

async function seed() {
  try {
    await connectDB();

    for (const hubData of SEED_HUBS) {
      const existingHub = await Hub.findOne({
        name: hubData.name,
        pincode: hubData.pincode
      });

      if (!existingHub) {
        await Hub.create(hubData);
        console.log(`Created hub: ${hubData.name}`);
      } else {
        console.log(`Hub already exists: ${hubData.name}`);
      }
    }

    const customerEmail = (process.env.SEED_CUSTOMER_EMAIL || "customer@swiftparcel.com")
      .trim()
      .toLowerCase();
    const customerPassword = process.env.SEED_CUSTOMER_PASSWORD;

    const agentEmail = (process.env.SEED_AGENT_EMAIL || "agent@swiftparcel.com")
      .trim()
      .toLowerCase();
    const agentPassword = process.env.SEED_AGENT_PASSWORD;

    if (!customerPassword || !agentPassword) {
      throw new Error(
        "SEED_CUSTOMER_PASSWORD and SEED_AGENT_PASSWORD must be set in backend/.env"
      );
    }

    const existingCustomer = await Customer.findOne({ email: customerEmail });
    if (!existingCustomer) {
      const hashedPassword = await bcrypt.hash(customerPassword, 10);
      await Customer.create({
        name: "Test Customer",
        email: customerEmail,
        password: hashedPassword,
        phone: "9876543210",
        role: "customer"
      });
      console.log(`Created seed customer: ${customerEmail}`);
    } else {
      console.log(`Seed customer already exists: ${customerEmail}`);
    }

    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash(agentPassword, 10);
      await Customer.create({
        name: "SwiftParcel Agent",
        email: agentEmail,
        password: hashedPassword,
        phone: "9876500001",
        role: "agent"
      });
      console.log(`Created seed agent: ${agentEmail}`);
    } else {
      console.log(`Seed agent already exists: ${agentEmail}`);
    }

    console.log("Database seeding completed successfully.");
  } catch (error) {
    console.error("Database seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
