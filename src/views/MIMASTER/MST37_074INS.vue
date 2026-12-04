/*--############################################################################
# Filename : MST37_074INS.vue
# Description : 마스터관리 > 뱃지 관리 (탭오더 관리자 "뱃지 관리" 이식)
#               메뉴별 뱃지·맵기 설정은 메뉴코드관리에서 함
# Date : 2026-12-03
################################################################################*/
<template>
  <div class="mst034">
    <!-- 상단: 화면명 + 버튼 -->
    <div class="flex justify-between items-center w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center mr-9 space-x-2 pr-5">
        <template v-if="mode === 'list'">
          <button @click="searchButton" class="button search md:w-auto w-14">조회</button>
          <button @click="newButton" class="button new md:w-auto w-14">신규</button>
        </template>
        <template v-else>
          <button @click="backToList" class="button search md:w-auto w-14">목록</button>
          <button @click="saveButton" class="button save md:w-auto w-14">저장</button>
          <button
            v-if="form.lngBadgeCode > 0"
            @click="deleteButton"
            class="button delete md:w-auto w-14">
            삭제
          </button>
        </template>
      </div>
    </div>

    <!-- ============ 목록 ============ -->
    <div v-if="mode === 'list'" class="mst034-body">
      <table class="mst034-form">
        <tbody>
        <tr>
          <th>뱃지명</th>
          <td>
            <input
              v-model="cond.name"
              type="text"
              class="mst034-input w-72"
              @keyup.enter="searchButton" />
          </td>
          <th>노출 여부</th>
          <td>
            <label class="mst034-radio"><input type="radio" v-model="cond.dispYn" value="" />전체</label>
            <label class="mst034-radio"><input type="radio" v-model="cond.dispYn" value="Y" />노출</label>
            <label class="mst034-radio"><input type="radio" v-model="cond.dispYn" value="N" />비노출</label>
          </td>
        </tr>
        </tbody>
      </table>

      <div class="flex justify-between items-end mt-6 mb-2">
        <div class="text-sm text-gray-600">총 {{ list.length }}건</div>
        <div class="text-xs text-gray-500">메뉴에 뱃지를 다는 것은 메뉴코드관리에서 합니다.</div>
      </div>

      <table class="mst034-list">
        <thead>
          <tr>
            <th class="w-20">NO</th>
            <th>뱃지명</th>
            <th>뱃지명(영)</th>
            <th class="w-28">컬러</th>
            <th>노출기간</th>
            <th class="w-24">노출 여부</th>
            <th class="w-24">적용 메뉴</th>
            <th class="w-28">수정일</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="list.length === 0">
            <td colspan="8" class="mst034-empty">
              {{ searched ? "조회된 뱃지가 없습니다." : "조회 버튼을 눌러 주세요." }}
            </td>
          </tr>
          <tr
            v-for="(item, idx) in list"
            :key="item.lngBadgeCode"
            class="mst034-row"
            @click="openDetail(item)">
            <td>{{ list.length - idx }}</td>
            <td>
              <span class="mst034-badge" :style="badgeStyle(item.strColor)">{{ item.strName }}</span>
            </td>
            <td>{{ item.strNameE }}</td>
            <td>{{ colorLabel(item.strColor) }}</td>
            <td>{{ periodText(item) }}</td>
            <td>{{ item.strDispYN === "Y" ? "노출" : "비노출" }}</td>
            <td>{{ item.lngMenuCount }}</td>
            <td>{{ item.strUpdateDate }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ============ 상세 ============ -->
    <div v-else class="mst034-body">
      <div class="mst034-sub-title">
        뱃지 관리 <span class="text-gray-400 mx-1">&gt;</span>
        <span class="text-red-700">{{ form.lngBadgeCode > 0 ? "상세" : "신규" }}</span>
      </div>

      <table class="mst034-form">
        <tbody>
        <tr>
          <th>뱃지 명 (국) <span class="text-red-600">*</span><div class="mst034-hint">10자까지 가능</div></th>
          <td>
            <input
              v-model="form.strName"
              type="text"
              maxlength="10"
              class="mst034-input w-60"
              @input="nameChecked = false" />
            <div class="mt-1">
              <button type="button" class="mst034-btn-sub" @click="checkName">중복체크</button>
              <span v-if="nameChecked" class="ml-2 text-xs text-green-700">사용 가능한 이름입니다.</span>
            </div>
          </td>
          <th>뱃지 컬러 <span class="text-red-600">*</span></th>
          <td>
            <div class="flex items-center">
              <select v-model="form.strColor" class="mst034-input w-48">
                <option value="">컬러 선택</option>
                <option v-for="c in colors" :key="c.value" :value="c.value">{{ c.label }}</option>
              </select>
              <span
                v-if="form.strName"
                class="mst034-badge ml-3"
                :style="badgeStyle(form.strColor)">
                {{ form.strName }}
              </span>
            </div>
          </td>
        </tr>
        <tr>
          <th>뱃지 명 (영)</th>
          <td>
            <input v-model="form.strNameE" type="text" maxlength="50" class="mst034-input w-60" />
          </td>
          <th>노출 여부</th>
          <td>
            <label class="mst034-radio"><input type="radio" v-model="form.strDispYN" value="Y" />노출</label>
            <label class="mst034-radio"><input type="radio" v-model="form.strDispYN" value="N" />비노출</label>
          </td>
        </tr>
        <tr>
          <th>노출기간</th>
          <td colspan="3">
            <label class="mst034-radio"><input type="radio" v-model="form.strDispType" value="N" />설정 안함</label>
            <label class="mst034-radio"><input type="radio" v-model="form.strDispType" value="D" />기간 설정</label>
            <label class="mst034-radio"><input type="radio" v-model="form.strDispType" value="H" />요일/시간대 설정</label>

            <div v-if="form.strDispType === 'D'" class="mt-3 flex items-center space-x-2">
              <input v-model="form.strDispStDate" type="date" class="mst034-input w-40" />
              <span>~</span>
              <input v-model="form.strDispEnDate" type="date" class="mst034-input w-40" />
            </div>

            <div v-if="form.strDispType === 'H'" class="mt-3 space-y-2">
              <div class="flex items-center flex-wrap">
                <label v-for="d in days" :key="d.value" class="mst034-radio">
                  <input type="checkbox" :value="d.value" v-model="dayList" />{{ d.label }}
                </label>
              </div>
              <div class="flex items-center space-x-1">
                <select v-model="time.stHour" class="mst034-input w-20">
                  <option v-for="h in hours" :key="'sh' + h" :value="h">{{ h }}</option>
                </select>
                <span>:</span>
                <select v-model="time.stMin" class="mst034-input w-20">
                  <option v-for="m in minutes" :key="'sm' + m" :value="m">{{ m }}</option>
                </select>
                <span class="px-2">~</span>
                <select v-model="time.enHour" class="mst034-input w-20">
                  <option v-for="h in hours" :key="'eh' + h" :value="h">{{ h }}</option>
                </select>
                <span>:</span>
                <select v-model="time.enMin" class="mst034-input w-20">
                  <option v-for="m in minutes" :key="'em' + m" :value="m">{{ m }}</option>
                </select>
              </div>
            </div>
          </td>
        </tr>
        </tbody>
      </table>

      <!-- 적용 메뉴 리스트 -->
      <div class="flex justify-between items-end mt-8 mb-2">
        <div class="mst034-sub-title !mb-0">적용 메뉴 리스트</div>
        <div class="text-xs text-gray-500">메뉴 추가는 메뉴코드관리에서 합니다.</div>
      </div>
      <table class="mst034-list">
        <thead>
          <tr>
            <th>매장명</th>
            <th class="w-36">메뉴코드</th>
            <th>메뉴명</th>
            <th class="w-28">등록일</th>
            <th class="w-20">삭제</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="menuList.length === 0">
            <td colspan="5" class="mst034-empty">
              {{ form.lngBadgeCode > 0 ? "적용된 메뉴가 없습니다." : "저장 후 메뉴코드관리에서 메뉴에 달 수 있습니다." }}
            </td>
          </tr>
          <tr v-for="m in menuList" :key="m.lngStoreCode + '_' + m.lngMenuCode">
            <td>{{ m.strStoreName }}</td>
            <td>{{ m.lngMenuCode }}</td>
            <td class="text-left pl-4">{{ m.strMenuName }}</td>
            <td>{{ m.strInsertDate }}</td>
            <td>
              <button type="button" class="mst034-link" @click="removeMenu(m)">삭제</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { useStore } from "vuex";
import Swal from "sweetalert2";

import PageName from "@/components/pageName.vue";
import { insertPageLog } from "@/customFunc/customFunc";
import {
  checkBadgeName,
  deleteBadge,
  deleteBadgeMenu,
  getBadgeList,
  getBadgeMenuList,
  saveBadge,
} from "@/api/master";

const store = useStore();
const userData = store.state.userData;
const groupCd = ref(userData.lngStoreGroup);

onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
  searchButton();
});

/* ---------- 고정 값 (탭오더 관리자와 동일) ---------- */
const colors = [
  { value: "BRAND", label: "브랜드 컬러" },
  { value: "#000000", label: "Black" },
  { value: "#0000FF", label: "Blue" },
  { value: "#22B14C", label: "Green" },
  { value: "#FF0000", label: "Red" },
  { value: "#cf0492", label: "Purple" },
  { value: "#ffe600", label: "Yellow" },
  { value: "#FFA500", label: "Orange" },
  { value: "#FFC0CB", label: "Pink" },
];
const days = [
  { value: "2", label: "월" },
  { value: "3", label: "화" },
  { value: "4", label: "수" },
  { value: "5", label: "목" },
  { value: "6", label: "금" },
  { value: "7", label: "토" },
  { value: "1", label: "일" },
  { value: "8", label: "공휴일" },
];
const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const minutes = ["00", "10", "20", "30", "40", "50"];

const colorLabel = (v) => (colors.find((c) => c.value === v) || {}).label || v || "";

// 브랜드 컬러는 회색 테두리로 표시 (실제 색은 각 매장 앱 기본색)
const badgeStyle = (color) => {
  if (!color || color === "BRAND") {
    return { background: "#ffffff", color: "#333333", border: "1px solid #9ca3af" };
  }
  const light = ["#ffe600", "#FFC0CB", "#FFA500"].includes(color);
  return { background: color, color: light ? "#222222" : "#ffffff", border: "1px solid " + color };
};

const periodText = (item) => {
  if (item.strDispType === "D") {
    return (item.strDispStDate || "") + " ~ " + (item.strDispEnDate || "");
  }
  if (item.strDispType === "H") {
    const nums = String(item.strDayNums || "").split(",").filter(Boolean);
    const names = days.filter((d) => nums.includes(d.value)).map((d) => d.label).join(",");
    return names + " " + (item.strDispStTime || "") + "~" + (item.strDispEnTime || "");
  }
  return "설정 안함";
};

/* ---------- 목록 ---------- */
const mode = ref("list");
const cond = ref({ name: "", dispYn: "" });
const list = ref([]);
const searched = ref(false);

const searchButton = async () => {
  try {
    store.state.loading = true;
    const res = await getBadgeList(groupCd.value, cond.value.name.trim(), cond.value.dispYn);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    list.value = res.data.badge || [];
    searched.value = true;
  } catch (e) {
    Swal.fire({ title: "조회 실패", text: e.message || String(e), icon: "error", confirmButtonText: "확인" });
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 상세 ---------- */
const emptyForm = () => ({
  lngBadgeCode: 0,
  strName: "",
  strNameE: "",
  strColor: "BRAND",
  strDispYN: "Y",
  strDispType: "N",
  strDispStDate: "",
  strDispEnDate: "",
  strDayNums: "",
  strDispStTime: "",
  strDispEnTime: "",
});
const form = ref(emptyForm());
const dayList = ref([]);
const time = ref({ stHour: "00", stMin: "00", enHour: "00", enMin: "00" });
const nameChecked = ref(false);
const menuList = ref([]);

const splitTime = (t) => {
  const [h, m] = String(t || "").split(":");
  return [hours.includes(h) ? h : "00", minutes.includes(m) ? m : "00"];
};

const newButton = () => {
  form.value = emptyForm();
  dayList.value = [];
  time.value = { stHour: "00", stMin: "00", enHour: "00", enMin: "00" };
  nameChecked.value = false;
  menuList.value = [];
  mode.value = "detail";
};

const openDetail = async (item) => {
  form.value = { ...emptyForm(), ...item };
  dayList.value = String(item.strDayNums || "").split(",").filter(Boolean);
  const [sh, sm] = splitTime(item.strDispStTime);
  const [eh, em] = splitTime(item.strDispEnTime);
  time.value = { stHour: sh, stMin: sm, enHour: eh, enMin: em };
  nameChecked.value = true; // 저장된 이름은 이미 확인된 이름
  menuList.value = [];
  mode.value = "detail";
  await loadMenus();
};

const loadMenus = async () => {
  if (!(form.value.lngBadgeCode > 0)) return;
  try {
    const res = await getBadgeMenuList(groupCd.value, form.value.lngBadgeCode);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    menuList.value = res.data.menu || [];
  } catch (e) {
    Swal.fire({ title: "적용 메뉴 조회 실패", text: e.message || String(e), icon: "error", confirmButtonText: "확인" });
  }
};

const backToList = async () => {
  mode.value = "list";
  await searchButton();
};

const checkName = async () => {
  const name = form.value.strName.trim();
  if (!name) {
    Swal.fire({ title: "뱃지 명(국)을 입력해 주세요.", icon: "warning", confirmButtonText: "확인" });
    return false;
  }
  try {
    const res = await checkBadgeName(groupCd.value, form.value.lngBadgeCode, name);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    if (Number(res.data.COUNT) > 0) {
      nameChecked.value = false;
      Swal.fire({ title: "이미 같은 이름의 뱃지가 있습니다.", icon: "warning", confirmButtonText: "확인" });
      return false;
    }
    nameChecked.value = true;
    return true;
  } catch (e) {
    Swal.fire({ title: "중복체크 실패", text: e.message || String(e), icon: "error", confirmButtonText: "확인" });
    return false;
  }
};

const validate = () => {
  const f = form.value;
  if (!f.strName.trim()) return "뱃지 명(국)을 입력해 주세요.";
  if (!nameChecked.value) return "뱃지 명(국) 중복체크를 해 주세요.";
  if (!f.strColor) return "뱃지 컬러를 선택해 주세요.";
  if (f.strDispType === "D") {
    if (!f.strDispStDate || !f.strDispEnDate) return "노출 시작일과 종료일을 입력해 주세요.";
    if (f.strDispStDate > f.strDispEnDate) return "노출 종료일이 시작일보다 빠릅니다.";
  }
  if (f.strDispType === "H") {
    if (dayList.value.length === 0) return "노출 요일을 하나 이상 선택해 주세요.";
    const st = time.value.stHour + ":" + time.value.stMin;
    const en = time.value.enHour + ":" + time.value.enMin;
    if (st === en) return "노출 시작 시간과 종료 시간이 같습니다.";
  }
  return "";
};

const saveButton = async () => {
  const msg = validate();
  if (msg) {
    Swal.fire({ title: msg, icon: "warning", confirmButtonText: "확인" });
    return;
  }

  const confirm = await Swal.fire({
    title: "저장하시겠습니까?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "저장",
    cancelButtonText: "취소",
  });
  if (!confirm.isConfirmed) return;

  const f = form.value;
  const payload = {
    ...f,
    strName: f.strName.trim(),
    strNameE: f.strNameE.trim(),
    strDayNums: f.strDispType === "H" ? days.filter((d) => dayList.value.includes(d.value)).map((d) => d.value).join(",") : "",
    strDispStTime: f.strDispType === "H" ? time.value.stHour + ":" + time.value.stMin : "",
    strDispEnTime: f.strDispType === "H" ? time.value.enHour + ":" + time.value.enMin : "",
    strDispStDate: f.strDispType === "D" ? f.strDispStDate : "",
    strDispEnDate: f.strDispType === "D" ? f.strDispEnDate : "",
  };

  try {
    store.state.loading = true;
    const res = await saveBadge(groupCd.value, payload, userData.lngSequence);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    form.value.lngBadgeCode = Number(res.data.BADGE_CD);
    Swal.fire({ title: "저장되었습니다.", icon: "success", confirmButtonText: "확인" });
    await loadMenus();
  } catch (e) {
    Swal.fire({ title: "저장 실패", text: e.message || String(e), icon: "error", confirmButtonText: "확인" });
  } finally {
    store.state.loading = false;
  }
};

const deleteButton = async () => {
  const cnt = menuList.value.length;
  const confirm = await Swal.fire({
    title: "뱃지를 삭제하시겠습니까?",
    text: cnt > 0 ? `이 뱃지가 달린 메뉴 ${cnt}개에서도 함께 빠집니다.` : "",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "삭제",
    cancelButtonText: "취소",
  });
  if (!confirm.isConfirmed) return;

  try {
    store.state.loading = true;
    const res = await deleteBadge(groupCd.value, form.value.lngBadgeCode);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    Swal.fire({ title: "삭제되었습니다.", icon: "success", confirmButtonText: "확인" });
    await backToList();
  } catch (e) {
    Swal.fire({ title: "삭제 실패", text: e.message || String(e), icon: "error", confirmButtonText: "확인" });
  } finally {
    store.state.loading = false;
  }
};

const removeMenu = async (m) => {
  const confirm = await Swal.fire({
    title: `'${m.strMenuName}' 메뉴에서 이 뱃지를 뺄까요?`,
    text: m.strStoreName,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "삭제",
    cancelButtonText: "취소",
  });
  if (!confirm.isConfirmed) return;

  try {
    const res = await deleteBadgeMenu(groupCd.value, form.value.lngBadgeCode, m.lngStoreCode, m.lngMenuCode);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    await loadMenus();
  } catch (e) {
    Swal.fire({ title: "삭제 실패", text: e.message || String(e), icon: "error", confirmButtonText: "확인" });
  }
};
</script>

<style scoped>
.mst034-body {
  width: 97%;
  margin-top: 0.75rem;
}
.mst034-sub-title {
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
}
.mst034-form {
  width: 100%;
  border-collapse: collapse;
  border-top: 2px solid #374151;
}
.mst034-form th {
  width: 160px;
  background: #f3f4f6;
  text-align: left;
  font-weight: 600;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e5e7eb;
  vertical-align: middle;
}
.mst034-form td {
  padding: 0.6rem 1rem;
  border-bottom: 1px solid #e5e7eb;
}
.mst034-hint {
  font-size: 0.75rem;
  font-weight: 400;
  color: #6b7280;
}
.mst034-input {
  border: 1px solid #d1d5db;
  border-radius: 4px;
  height: 2.1rem;
  padding: 0 0.5rem;
}
.mst034-radio {
  display: inline-flex;
  align-items: center;
  margin-right: 1.25rem;
  cursor: pointer;
}
.mst034-radio input {
  margin-right: 0.35rem;
}
.mst034-btn-sub {
  border: 1px solid #d1d5db;
  background: #f9fafb;
  border-radius: 4px;
  padding: 0.25rem 0.9rem;
  font-size: 0.8rem;
}
.mst034-list {
  width: 100%;
  border-collapse: collapse;
  border-top: 2px solid #374151;
  font-size: 0.9rem;
}
.mst034-list th {
  background: #f3f4f6;
  padding: 0.7rem 0.5rem;
  font-weight: 600;
  border-bottom: 1px solid #e5e7eb;
}
.mst034-list td {
  text-align: center;
  padding: 0.6rem 0.5rem;
  border-bottom: 1px solid #e5e7eb;
}
.mst034-row {
  cursor: pointer;
}
.mst034-row:hover {
  background: #f9fafb;
}
.mst034-empty {
  color: #9ca3af;
  padding: 2rem 0 !important;
}
.mst034-badge {
  display: inline-block;
  border-radius: 9999px;
  padding: 0.1rem 0.7rem;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
}
.mst034-link {
  color: #b91c1c;
  text-decoration: underline;
}
</style>
