export interface UserInput {
  fullname: {
    firstname: string;
    lastname?: string;
  };
  email: string;
  password: string;
  role: "instructor" | "student";
  gender?: string;
  imageUrl: string;
}
