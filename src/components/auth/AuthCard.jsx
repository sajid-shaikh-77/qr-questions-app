import { Card, CardContent, CardHeader, CardTitle } from "../ui";

export default function AuthCard({ title, description, children }) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-8 sm:px-6 sm:py-12">
      <Card className="border-[#064e47]/10 shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-2xl text-[#064e47]">{title}</CardTitle>
          {description && (
            <p className="text-sm leading-6 text-gray-600">{description}</p>
          )}
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </div>
  );
}
