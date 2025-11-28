
import RoastMySchedulePageClient from "./roastMyScheduleClient";
import {getAllSchedules} from "@/lib/db";

export default async function RoastMySchedulePage() {


  const allSchedules = await getAllSchedules();
  

  return(
    <RoastMySchedulePageClient posts={allSchedules}/>
  );
}
