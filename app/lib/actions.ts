"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import postgres from "postgres";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";

const sql = postgres(process.env.POSTGRES_URL!, { ssl: "require" });

const FormSchema = z.object({
  id: z.string(),
  customerId: z.string({
    invalid_type_error: "Please select a customer.",
  }),
  amount: z.coerce
    .number()
    .gt(0, { message: "Please enter an amount great than $0." }),
  status: z.enum(["pending", "paid"], {
    invalid_type_error: "Please select an invoice status.",
  }),
  date: z.string(),
});

const CustomerSchema = z.object({
  id: z.string(),
  name: z.string({
    invalid_type_error: "Please input customer name.",
  }),
  email: z.string().email(),
  image: z.string({
    invalid_type_error: "Please add a valid image.",
  }),
});

// Use Zod to update the expected types
const UpdateInvoice = FormSchema.omit({ id: true, date: true });
const CreateInvoice = FormSchema.omit({ id: true, date: true });

const CreateCustomer = CustomerSchema.omit({ id: true });
const UpdateCustomer = CustomerSchema.omit({ id: true });

export type State = {
  errors?: {
    customerId?: string[];
    amount?: string[];
    status?: string[];
  };
  message?: string | null;
};

export type CustomerState = {
  errors?: {
    name?: string[];
    email?: string[];
    image?: string[];
  };
  message?: string | null;
  fields?: Record<string, string | undefined>;
};

export async function createInvoice(prevState: State, formData: FormData) {
  // Validate form using Zod
  const validatedFields = CreateInvoice.safeParse({
    customerId: formData.get("customerId"),
    amount: formData.get("amount"),
    status: formData.get("status"),
  });

  // If form validation fails, return errors early. Otherwise, continue
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Create Invoice",
    };
  }

  // Prepare data for insertion into the database
  const { customerId, amount, status } = validatedFields.data;
  const amountInCents = amount * 100;
  const date = new Date().toISOString().split("T")[0];

  // Insert data into the database
  try {
    await sql`
    INSERT INTO invoices (customer_id, amount, status, date)
    VALUES (${customerId}, ${amountInCents}, ${status}, ${date})
  `;
  } catch (error) {
    console.error(error);
    return {
      message: "Database Error: Failed to Create Invoice.",
    };
  }
  // Revalidate the cache for the invoices page and redirect the user
  revalidatePath("/dashboard/invoices");
  redirect("/dashboard/invoices");
}

export async function updateInvoice(
  id: string,
  prevState: State,
  formData: FormData,
) {
  // Validate form using Zod
  const validatedFields = UpdateInvoice.safeParse({
    customerId: formData.get("customerId"),
    amount: formData.get("amount"),
    status: formData.get("status"),
  });

  // If form validation failes, return errors early. Otherwise, continue
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Update Invoice",
    };
  }

  // Prepare data for insertion into the database
  const { customerId, amount, status } = validatedFields.data;
  const amountInCents = amount * 100;

  try {
    await sql`
    UPDATE invoices
    SET customer_id = ${customerId}, amount = ${amountInCents}, status = ${status}
    WHERE id = ${id}
  `;
  } catch (error) {
    console.error(error);
    return {
      message: "Database Error: Failed to Update Invoice",
    };
  }

  revalidatePath("/dashboard/invoices");
  redirect("/dashboard/invoices");
}

export async function deleteInvoice(id: string) {
  try {
    await sql`
    DELETE FROM invoices WHERE id = ${id}
  `;
  } catch (error) {
    console.error(error);
    return {
      message: "Database Error: Failed to Delete Invoice",
    };
  }

  revalidatePath("/dashboard/invoices");
}

export async function createCustomer(
  prevState: CustomerState,
  formData: FormData,
) {
  // Validate form using Zod
  const validatedFields = CreateCustomer.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    image: formData.get("image"),
  });

  console.log(formData.get("image"));

  // If form validation fails return errors early. Otherwise, continue
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Create Customer",
      fields: {
        name: formData.get("name") as string | "",
        email: formData.get("email") as string | "",
        image: formData.get("image") as string | "",
      },
    };
  }

  // Prepare data for insertion into the database
  const { name, email, image } = validatedFields.data;

  try {
    await sql`
    INSERT into customers (name, email, image_url)
    VALUES (${name}, ${email}, ${image})
  `;
  } catch (error) {
    console.error(error);
    return {
      message: "Database Error: Failed to Create Customer.",
      fields: {
        name: formData.get("name") as string | "",
        email: formData.get("email") as string | "",
        image: formData.get("image") as string | "",
      },
    };
  }

  // Revalidate the catch for the customer page and redirect the user
  revalidatePath("/dashboard/customers");
  redirect("/dashboard/customers");
}

export async function updateCustomer(
  id: string,
  prevState: CustomerState,
  formData: FormData,
) {
  // Validate fields using Zod
  const validatedFields = UpdateCustomer.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    image: formData.get("image"),
  });

  // If form validation fails return errors early. Otherwise, continue
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Update Customer",
      fields: {
        name: formData.get("name") as string | "",
        email: formData.get("email") as string | "",
        image: formData.get("image") as string | "",
      },
    };
  }

  // Prepare data for insertion into the database
  const { name, email, image } = validatedFields.data;

  try {
    await sql`
  UPDATE customers
  SET name=${name}, email=${email}, image_url=${image}
  WHERE id = ${id}
  
`;
  } catch (error) {
    console.error(error);
    return {
      message: "Database Error: Failed to Update Customer",
      fields: {
        name: formData.get("name") as string | "",
        email: formData.get("email") as string | "",
        image: formData.get("image") as string | "",
      },
    };
  }

  revalidatePath("/dashboard/customers");
  redirect("/dashboard/customers");
}

export async function deleteCustomer(id: string) {
  try {
    await sql`
  DELETE FROM customers WHERE NOT EXIST(
    SELECT 1
    FROM invoices i 
    WHERE i.customer_id=${id}
`;
  } catch (error) {
    console.error(error);
    return {
      message: "Database Error: Failed to Delete Customer",
    };
  }

  revalidatePath("/dashboard/customers");
}

export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  try {
    await signIn("credentials", formData);
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return "Invalid credentials.";
        default:
          return "Something went wrong.";
      }
    }
    throw error;
  }
}
