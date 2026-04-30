import { Button } from "@/components/ui/button";
import React from "react";
import { Loader2 } from "lucide-react";

interface CustomButtonProps extends React.ComponentProps<typeof Button> {
  isLoading?: boolean;
}

const CustomButton = React.forwardRef<HTMLButtonElement, CustomButtonProps>((props, ref) => {
  const { isLoading, disabled, children, ...rest } = props;

  return (
    <Button ref={ref} {...rest} disabled={disabled || isLoading}>
      {isLoading ? <Loader2 className="animate-spin" /> : children}
    </Button>
  );
});

export default CustomButton;
