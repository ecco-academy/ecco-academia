import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import type { Price } from "@/types/course";
import clsx from "clsx";
import React from "react";

export interface CoursePriceCardProps {
  price: Price;
  description?: string;
  className?: string;
}
export const CoursePriceCard: React.FC<CoursePriceCardProps> = ({
  price,
  description,
  className,
}) => (
  <Card className={clsx("pt-4", className)}>
    <CardContent>
      <h3 className="font-semibold text-lg text-gray-dark mb-3 block">Precio</h3>
      <span className="text-3xl text-gray-dark font-semibold block whitespace-nowrap">
        {formatPrice(price.amountCents, price.currency)}
      </span>
      <span className="text-sm text-gray-dark">{description}</span>
    </CardContent>
  </Card>
);
