import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  state: string | null;
  zipCode: string;
  isDefault: boolean;
}

interface AddressRow {
  id: string;
  label: string | null;
  street: string;
  city: string;
  state: string | null;
  zip_code: string;
  is_default: boolean | null;
  user_id: string;
}

const mapToAddress = (row: AddressRow): Address => ({
  id: row.id,
  label: row.label || "Home",
  street: row.street,
  city: row.city,
  state: row.state,
  zipCode: row.zip_code,
  isDefault: row.is_default || false,
});

export const useAddresses = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["addresses", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false });

      if (error) throw error;
      return (data as AddressRow[]).map(mapToAddress);
    },
    enabled: !!user,
  });
};

interface CreateAddressData {
  label: string;
  street: string;
  city: string;
  state?: string;
  zipCode: string;
  isDefault?: boolean;
}

export const useCreateAddress = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: CreateAddressData) => {
      if (!user) throw new Error("Must be logged in");

      // If this is set as default, unset other defaults first
      if (data.isDefault) {
        await supabase
          .from("addresses")
          .update({ is_default: false })
          .eq("user_id", user.id);
      }

      const { error } = await supabase.from("addresses").insert({
        user_id: user.id,
        label: data.label,
        street: data.street,
        city: data.city,
        state: data.state || null,
        zip_code: data.zipCode,
        is_default: data.isDefault || false,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Address added successfully");
    },
    onError: (error) => {
      toast.error("Failed to add address: " + error.message);
    },
  });
};

export const useUpdateAddress = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ id, ...data }: CreateAddressData & { id: string }) => {
      if (!user) throw new Error("Must be logged in");

      // If this is set as default, unset other defaults first
      if (data.isDefault) {
        await supabase
          .from("addresses")
          .update({ is_default: false })
          .eq("user_id", user.id)
          .neq("id", id);
      }

      const { error } = await supabase
        .from("addresses")
        .update({
          label: data.label,
          street: data.street,
          city: data.city,
          state: data.state || null,
          zip_code: data.zipCode,
          is_default: data.isDefault || false,
        })
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Address updated successfully");
    },
    onError: (error) => {
      toast.error("Failed to update address: " + error.message);
    },
  });
};

export const useDeleteAddress = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error("Must be logged in");

      const { error } = await supabase
        .from("addresses")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Address deleted successfully");
    },
    onError: (error) => {
      toast.error("Failed to delete address: " + error.message);
    },
  });
};

export const useSetDefaultAddress = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error("Must be logged in");

      // Unset all defaults
      await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);

      // Set new default
      const { error } = await supabase
        .from("addresses")
        .update({ is_default: true })
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Default address updated");
    },
    onError: (error) => {
      toast.error("Failed to update default address: " + error.message);
    },
  });
};