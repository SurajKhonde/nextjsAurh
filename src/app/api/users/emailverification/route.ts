import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { connect } from "@/dbconfig/dbconfig";
import EmailVerification from "@/app/model/emailVerifiction";
import { setAuthCookie } from "@/lib/setAuthCookie";
import User from "@/app/model/userModel";

connect();

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const tempUserId = cookieStore.get("tempUserId")?.value;
    

    if (!tempUserId) {
      return NextResponse.json({ error: "Temp user ID missing" }, { status: 400 });
    }

    const { otp } = await req.json();
    const userInfo = await User.findOne({_id: tempUserId })
    const tokenDoc = await EmailVerification.findOne({ userId: tempUserId });
    if (!tokenDoc) {
      return NextResponse.json({ error: "Token not found" }, { status: 404 });
    }

    // Check expiration
    if (new Date() > tokenDoc.expiresAt) {
      return NextResponse.json({ error: "OTP expired" }, { status: 400 });
    }

    const hashedEnteredOtp = crypto.createHash("sha256").update(otp).digest("hex");
    if (hashedEnteredOtp !== tokenDoc.token) {
      return NextResponse.json({ error: "Invalid OTP" }, { status: 400 });
    }

    await EmailVerification.deleteOne({ _id: tokenDoc._id });
    userInfo.isVerified =true
    await userInfo.save();

    // ✅ Set JWT cookie
    setAuthCookie(userInfo._id.toString(), userInfo.email)
    
    return NextResponse.json({ message: "OTP verified successfully", success: true });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}
