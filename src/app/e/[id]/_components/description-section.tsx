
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
        { description }
      </p>
    </div>
  );
};

export default DescriptionSection;
