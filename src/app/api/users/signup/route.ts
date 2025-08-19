// src/app/api/users/signup/route.ts
import { connect } from "@/dbconfig/dbconfig";
import User from "@/app/model/userModel";
import VerificationToken from "@/app/model/emailVerifiction";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

connect();

export async function POST(request: NextRequest) {
  try {
    const reqBody = await request.json();
    const { firstName, lastName, email, password } = reqBody;

    // 1️⃣ Validate input
    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    // 2️⃣ Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    // 3️⃣ Create user (password hashed in pre-save hook)
    const newUser = new User({ firstname: firstName, lastname: lastName, email, password });
    const savedUser = await newUser.save();

    // 4️⃣ Generate 6-digit OTP and hash it
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    // 5️⃣ Save OTP in VerificationToken
    await VerificationToken.create({
      userId: savedUser._id,
      token: hashedOtp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 min
    });

    // 6️⃣ Create response and set temp user cookie
    const res = NextResponse.json(
      {
        message: "User created. Verify your email.",
        success: true,
        otp, // ⚠️ remove in production
      },
      { status: 201 }
    );

    // Set HTTP-only cookie for temporary userId
    res.cookies.set({
      name: "tempUserId",
      value: savedUser._id.toString(),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 10 * 60, // 10 minutes
      path: "/",
    });

    return res;
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error:"Something went wrong" }, { status: 500 });
  }
}
