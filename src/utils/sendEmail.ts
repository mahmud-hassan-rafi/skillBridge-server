import { transporter } from "../config/mailTransporter.js";

export const sendEmail = async (
  to: string | undefined,
  subject: string,
  html: string,
) => {
  if (!to || !subject || !html) return "must be provide to & subject & html";

  const transporterRes = await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject,
    html,
  });

  console.log(transporterRes);
};
