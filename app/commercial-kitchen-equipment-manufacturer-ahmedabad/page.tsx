import { Suspense } from 'react';
import { CommercialKitchenManufacturerPage } from '../../src/views/CommercialKitchenManufacturerPage';

export const metadata = {
  title: 'Commercial Kitchen Equipment Manufacturer in Ahmedabad | Raj Tandoor',
  description:
    'Raj Tandoor & Kitchen Equipment — Ahmedabad-based manufacturer of commercial kitchen equipment. Tandoors, cooking ranges, stainless steel fabrication, ventilation, refrigeration and more. 500+ kitchens equipped across India.',
  alternates: {
    canonical: '/commercial-kitchen-equipment-manufacturer-ahmedabad',
  },
};

export default function Page() {
  return (
    <Suspense>
      <CommercialKitchenManufacturerPage />
    </Suspense>
  );
}
