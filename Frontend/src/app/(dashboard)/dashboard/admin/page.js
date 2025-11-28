
import AdminPageClient from "./adminClient";
import { getAllFlaggedComment_Admin } from "@/lib/db";

export default async function AdminPage() {


  const allFlaggedComments = await getAllSchedules();
  

  return(
    <AdminPageClient flaggedComments={allFlaggedComments}/>
  );
}