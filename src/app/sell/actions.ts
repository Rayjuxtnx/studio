
'use server';

import { z } from 'zod';
import { generateProductDescription } from '@/ai/flows/generate-product-description';

const formSchema = z.object({
  productName: z.string(),
  productFeatures: z.string(),
  targetAudience: z.string(),
  keywords: z.string(),
  tone: z.string().optional(),
});

type State = {
  description?: string | null;
  error?: string | null;
};

export async function generateDescriptionAction(
  prevState: State | null,
  formData: FormData
): Promise<State> {
  try {
    const validatedFields = formSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
      return { error: 'Invalid input.' };
    }

    const result = await generateProductDescription(validatedFields.data);

    if (result.description) {
      return { description: result.description, error: null };
    }

    return { error: 'Failed to generate description.' };
  } catch (error) {
    console.error(error);
    return { error: 'An unexpected error occurred.' };
  }
}
