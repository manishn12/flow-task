import { Resend } from "resend";
import { APP_FROM_EMAIL } from "../constants/app.constants.js";

class ResendService {
  private static instance: ResendService | null = null;
  private client: Resend | null = null;

  private constructor(){
    if (!ResendService.instance) {
      ResendService.instance = this;
      this.client = this.createResendInstance();
    }
  }

  private createResendInstance(){
    return new Resend(process.env.RESEND_API_KEY);
  }

  public sendEmail(to: string, subject: string, html: string) {
    if (!this.client) throw new Error("Resend client is not initialized");
    const obj = {
      from: APP_FROM_EMAIL,
      to,
      subject,
      html
    };

    return this.client.emails.send(obj);
  }

  static getInstance(){
    if (!ResendService.instance){
      ResendService.instance = new ResendService();
    }
    return ResendService.instance;
  }
}

export default ResendService.getInstance();