
import { NextResponse } from "next/server";
import { connect } from "@/dbconfig/dbconfig";
import bcrypt from "bcryptjs";
import User from "@/app/model/userModel";
import { setAuthCookie } from "@/lib/setAuthCookie";
connect();
export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 400 });
    }

    // if (!user.isVerified) {
    //   return NextResponse.json({ message: "Please verify your email first" }, { status: 400 });
    // }

    // ✅ Set JWT cookie
    setAuthCookie(user._id.toString(), user.email);
    return NextResponse.json({ message: "Login successful",success:true });
  } catch (error) {
    console.log(error)
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}