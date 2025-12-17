"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";

const HeroGetStartedButton = () => {
  const router = useRouter();
  const { isSignedIn, isLoaded } = useUser();

  const handleClick = () => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      router.push("/sign-in");
    } else {
      router.push("/ai");
    }
  };

  return (
    <Button
      size="sm"
      onClick={handleClick}
      className="rounded-full hidden lg:flex border border-foreground/20"
    >
      {isSignedIn ? "Next" : "Get Started"}
      <ArrowRight className="w-4 h-4 ml-1" />
    </Button>
  );
};

export default HeroGetStartedButton;
