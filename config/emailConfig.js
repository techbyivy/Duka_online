import nodemailer from "nodemailer";
import dotenv from "dotenv"
dotenv.config()


//create transport
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER, // THE FROM email => the sender email
        pass: process.env.EMAIL_PASS //App password
    }
})

export default transporter;