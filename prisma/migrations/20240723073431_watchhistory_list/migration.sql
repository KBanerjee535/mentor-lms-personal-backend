-- CreateTable
CREATE TABLE "watchhistory" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "video_id" UUID NOT NULL,
    "started_on" TIMESTAMP(3) NOT NULL,
    "playedTill" REAL NOT NULL,
    "ended_on" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "watchhistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "watchhistory_user_id_course_id_video_id_key" ON "watchhistory"("user_id", "course_id", "video_id");

-- AddForeignKey
ALTER TABLE "watchhistory" ADD CONSTRAINT "watchhistory_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "watchhistory" ADD CONSTRAINT "watchhistory_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "watchhistory" ADD CONSTRAINT "watchhistory_video_id_fkey" FOREIGN KEY ("video_id") REFERENCES "videos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
