import { CheckoutView } from "@/src/modules/membership/components/checkout-view";
export default async function Page({ params }: { params: Promise<{ orderId: string }> }) {
  return <main className="max-w-2xl mx-auto p-6 space-y-6"><h1 className="text-3xl">Your saved receipt</h1><CheckoutView id={(await params).orderId} success /></main>;
}
