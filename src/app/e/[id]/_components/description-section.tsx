
import * as React from "react";

const DescriptionSection = ({description}: {description: string}) => {
  return (  
    <div className="flex flex-col gap-6 rounded-2xl border bg-card p-6 text-card-foreground">
      <div className="max-w-xl">
        <h2 className="text-2xl font-semibold">
          Description
        </h2>
      </div>
      <p className="whitespace-pre-wrap text-lg text-muted-foreground">
        {`🌴 Rick & Roxy: Miami After Dark
Neon lights. Coastal energy. Late-night drinks.
Inspired by warm nights and waterfront city vibes, this is the kind of party where the energy builds fast and doesn't slow down.

🍸 What’s included:
    •    3-HOUR OPEN BAR from 9 PM–12 AM
    •    Two rooms with rotating DJs and different sounds
    •    Access to the VIP area
    •    Great music, strong drinks, and immaculate vibes

Dress clean. Think pastels, gold chains, or whatever feels like late-night Miami. No rules — just good music, good drinks, and good people.
Doors open at 9 PM. Let the night take it from there`}
      </p>
    </div>
  );
};

export default DescriptionSection;
