import amqp from "amqplib";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export const startSendOtpConsumer = async () => {
  try {
    const connection = await amqp.connect({
      protocol: "amqp",
      hostname: process.env.rabbitmq_Host,
      port: 5672,
      username: process.env.rabbitmq_Username,
      password: process.env.rabbitmq_Password,
    });

    const channel = await connection.createChannel();
    const queueName = "send-otp";
    await channel.assertQueue(queueName, { durable: true });
    console.log("👌 mail service consumer started, listning for otp emails");
    channel.consume(queueName, async (mess) => {
      if (mess) {
        try {
          const { to, subject, body } = JSON.parse(mess.content.toString());
          const transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 465,
            auth: {
              user: process.env.USER,
              pass: process.env.PASSWORD,
            },
          });
          await transporter.sendMail({
            from: "Chat App",
            to,
            subject,
            text: body,
          });
          console.log(`otp mail send to ${to}`);
          channel.ack(mess);
        } catch (error) {
          console.log("failed to send otp", error);
        }
      }
    });
  } catch (error) {
    console.log("failed to start rabbbitmq consumer", error);
  }
};
