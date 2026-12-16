
import { useOrganization, useOrganizationList } from "@clerk/clerk-react";

import { Hint } from "@/components/hint";
import { cn } from "@/lib/utils";

type ItemProps = {
  id: string;
  name: string;
  imageUrl: string;
};

export const Item = ({ id, name, imageUrl }: ItemProps) => {
  const { organization } = useOrganization();
  const { setActive } = useOrganizationList();

  const isActive = organization?.id === id;

  const onClick = () => {
    if (!setActive) return;

    setActive({ organization: id });
  };

  return (
    <div className="aspect-square relative">
      <Hint label={name} side="right" align="start" sideOffset={18}>
        <img
          src={imageUrl}
          alt={name}
          onClick={onClick}
          className={cn(
            "absolute inset-0 h-full w-full rounded-md cursor-pointer opacity-75 hover:opacity-100 transition",
            isActive && "opacity-100",
          )}
        />
      </Hint>
    </div>
  );
};
