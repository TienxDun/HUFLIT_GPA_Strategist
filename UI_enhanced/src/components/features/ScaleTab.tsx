import React, { memo } from "react";
import { motion } from "framer-motion";
import { GradeScaleTable } from "./scale/GradeScaleTable";
import { RankTable } from "./scale/RankTable";
import { ScheduleTable } from "./scale/ScheduleTable";
import { RoomCodeTable } from "./scale/RoomCodeTable";

export const ScaleTab = memo(() => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch pb-4 min-w-full">
      {/* Cột trái: Thang điểm & Xếp loại */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="lg:col-span-4 flex flex-col justify-between gap-2.5 w-full"
      >
        {/* Card 1: Thang điểm học tập */}
        <GradeScaleTable />

        {/* Card 2: Xếp loại học lực */}
        <RankTable
          title="Xếp loại Học lực"
          data={[
            { rank: "Xuất sắc", range: "3.6 - 4.0", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" },
            { rank: "Giỏi", range: "3.2 - 3.59", color: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300" },
            { rank: "Khá", range: "2.5 - 3.19", color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300" },
            { rank: "Trung bình", range: "2.0 - 2.49", color: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
            { rank: "Yếu", range: "1.0 - 1.99", color: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300" },
            { rank: "Kém", range: "0.0 - 0.99", color: "bg-red-100 text-red-700 dark:bg-rose-500/15 dark:text-rose-300" },
          ]}
        />

        {/* Card 3: Điểm rèn luyện */}
        <RankTable
          title="Điểm rèn luyện"
          labelColumnName="Xếp loại"
          valueColumnName="Khoảng điểm"
          data={[
            { rank: "Xuất sắc", range: "90 - 100", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" },
            { rank: "Tốt", range: "80 - 89", color: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300" },
            { rank: "Khá", range: "65 - 79", color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300" },
            { rank: "Trung bình", range: "50 - 64", color: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
            { rank: "Yếu", range: "35 - 49", color: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300" },
            { rank: "Kém", range: "0 - 34", color: "bg-red-100 text-red-700 dark:bg-rose-500/15 dark:text-rose-300" },
          ]}
        />
      </motion.div>

      {/* Cột phải: Thời gian biểu tiết học (đồng bộ chiều cao cột trái) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="lg:col-span-8 flex flex-col w-full"
      >
        <ScheduleTable />
      </motion.div>

      {/* Hàng dưới toàn chiều rộng: Ký hiệu phòng học & Cơ sở (Bento ngang) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="lg:col-span-12 w-full"
      >
        <RoomCodeTable />
      </motion.div>
    </div>
  );
});

ScaleTab.displayName = "ScaleTab";
