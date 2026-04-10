export interface CartItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  stripePriceId?: string | null;
  imageUrl?: string | null;
  sizeLabel?: string | null;
}
