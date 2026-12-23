// QR ORDER 대그룹 화면 (QR DB 전용 마스터, 114 ASMX → QR API 관리용 주소)
import QR01_001INS from "@/views/MIQRORDER/QR01_001INS.vue";
import QR01_002INS from "@/views/MIQRORDER/QR01_002INS.vue";
import QR01_003INS from "@/views/MIQRORDER/QR01_003INS.vue";
import QR01_004INS from "@/views/MIQRORDER/QR01_004INS.vue";

export default function qrorderRouter() {
  return [
    {
      path: "QR01_001INS.xml",
      component: QR01_001INS,
    },
    {
      path: "QR01_002INS.xml",
      component: QR01_002INS,
    },
    {
      path: "QR01_003INS.xml",
      component: QR01_003INS,
    },
    {
      path: "QR01_004INS.xml",
      component: QR01_004INS,
    },
  ];
}
