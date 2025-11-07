import { UploadForm } from '@/components/upload/UploadForm';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function UploadPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload a Receipt or Price Tag</CardTitle>
        <CardDescription>
          Select an image of a product tag or receipt. Our AI will extract the
          product name and price to verify it against our database.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <UploadForm />
      </CardContent>
    </Card>
  );
}
