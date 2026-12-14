import mongoose from "mongoose";
import dns from "node:dns";

// Pakistani ISPs par MongoDB Atlas SRV DNS block ko bypass karne ke liye Google & Cloudflare DNS
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectDB = async () => {
  try {
    // [CUSTOMIZE-ZONE]: Connection options agar future mein poolSize waghera barhana ho
    const connectionInstance = await mongoose.connect(process.env.MONGODB_URI, {
      autoIndex: true,
    });

    console.log(
      `\n✅ MongoDB Connected! DB Host: ${connectionInstance.connection.host}`
    );
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;
