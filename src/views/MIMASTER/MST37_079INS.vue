/*--############################################################################
# Filename : MST37_079INS.vue
# Description : 마스터관리 > 테이블POS 로고 · 대기화면
#               mstCustControl 중 테이블POS 행만 (포스 99 고정, 매뉴얼 기준)
#                 표시화면 100 로고   : 메뉴 화면 왼쪽 위. 매장당 1개, 파일명만 씀 (권장 500×150)
#                 표시화면 101 인트로 : 대기화면. 순번 = 표시 순서, 표시 시간 = 이미지 전환 시간 / 영상은 영상 길이
#                                       이미지 · 영상(mp4) 섞어 써도 됨 (권장 1920×1200 또는 1920×1080)
#               포스 999 는 백업 행이라 건드리지 않음
#               파일은 MST37_079INS_Image.ashx 로 올림 (jpg · png 1MB, mp4 30MB, 이름은 서버가 정함)
#               1차 : 등록 · 수정 · 삭제 · 순서
#               2차 : 태블릿에 적용 = 배포파일등록 · 배포등록과 같은 테이블에 배포 1건 (위치 TablePosImage, 대상 그 매장 1곳)
#                     이 매장에 아직 배포 안 된 파일만 보냄. 배포파일등록 · 배포등록 화면은 그대로
# Date : 2026-12-10
################################################################################*/
<template>
  <div class="tp">
    <div class="flex justify-between items-center w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center mr-9 space-x-2 pr-5">
        <button @click="searchButton" class="button search md:w-auto w-14">조회</button>
        <button type="button" class="button save md:w-auto" :disabled="!searched" @click="deploy">태블릿에 적용</button>
      </div>
    </div>

    <div class="tp-cond">
      <div class="tp-cond__store">
        <PickStore
          compactSearchBar
          main-name="매장명"
          :hidesub="true"
          :hideAttr="true"
          :compactStoreComboMaxRem="18"
          :storeDropdownMinWidthRem="18"
          dynamicStoreClass3="!w-[8rem]"
          @update:storeGroup="(e) => (groupCd = e)"
          @update:storeCd="onStore"></PickStore>
      </div>
      <span class="tp-note">
        로고는 메뉴 화면 왼쪽 위에, 대기화면은 순번 순서대로 테이블POS 대기화면에 나옵니다. 다 고친 뒤 <b>태블릿에 적용</b>을 눌러야 새 파일이 태블릿으로 배포됩니다. 태블릿 반영 : 파일은 <b>태블릿에 적용</b>(배포)으로, 파일 이름 · 순서 · 표시 시간 · 삭제는 <b>POS 환경수신</b>으로 갑니다. 둘 다 받은 뒤 태블릿 앱을 다시 켜거나 대기화면을 터치하면 바뀝니다.
      </span>
    </div>

    <div class="tp-body">
      <!-- ===== 목록 ===== -->
      <div class="tp-panel">
        <!-- 로고 -->
        <div class="tp-panel__head">
          <span class="font-bold">로고</span>
          <span class="text-xs text-gray-500">메뉴 화면 왼쪽 위 · 매장당 1개</span>
          <div class="ml-auto flex gap-2">
            <button type="button" class="tp-btn tp-btn--sm" :disabled="!searched" @click="pickLogo">
              {{ logo ? "변경" : "+ 등록" }}
            </button>
          </div>
        </div>
        <div
          class="tp-logo"
          :class="{ 'is-selected': editing && form.kind === 'logo', 'cursor-pointer': !!logo }"
          @click="logo && pickLogo()">
          <template v-if="logo">
            <img v-if="thumbs[logo.fileName]" :src="thumbs[logo.fileName]" class="tp-logo__img" alt="" />
            <span v-else class="tp-logo__img text-xs text-gray-400">{{ thumbFailed[logo.fileName] ? "미리보기 없음" : "…" }}</span>
            <span class="text-sm break-all">{{ logo.fileName }}</span>
          </template>
          <span v-else class="text-sm text-gray-400">
            {{ searched ? "등록된 로고가 없습니다." : "매장을 고르고 조회를 눌러 주세요." }}
          </span>
        </div>

        <!-- 대기화면(인트로) -->
        <div class="tp-panel__head tp-panel__head--sub">
          <span class="font-bold">대기화면</span>
          <span class="text-sm text-gray-500">{{ searched ? `${rows.length}개` : "" }}</span>
          <div class="ml-auto flex gap-2">
            <button type="button" class="tp-btn tp-btn--sm" :disabled="!orderChanged" @click="saveOrder">순서 저장</button>
            <button type="button" class="tp-btn tp-btn--sm" :disabled="!searched" @click="newIntro">+ 등록</button>
          </div>
        </div>
        <table class="tp-table">
          <thead>
            <tr>
              <th class="w-14">순번</th>
              <th class="w-32">미리보기</th>
              <th class="w-14">종류</th>
              <th>파일명</th>
              <th class="w-24">표시 시간</th>
              <th class="w-20">순서</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="rows.length === 0">
              <td colspan="6" class="tp-empty">
                {{ searched ? "등록된 대기화면이 없습니다. + 등록을 눌러 추가하세요." : "매장을 고르고 조회를 눌러 주세요." }}
              </td>
            </tr>
            <tr
              v-for="(r, i) in rows"
              :key="r.seq"
              class="cursor-pointer"
              :class="{ 'is-selected': editing && form.kind === 'intro' && form.seq === r.seq }"
              @click="pickIntro(r)">
              <td>{{ i + 1 }}</td>
              <td>
                <span v-if="isVideo(r.fileName)" class="tp-thumb tp-thumb--video">▶ 영상</span>
                <img v-else-if="thumbs[r.fileName]" :src="thumbs[r.fileName]" class="tp-thumb" alt="" />
                <span v-else class="text-xs text-gray-400">{{ thumbFailed[r.fileName] ? "미리보기 없음" : "…" }}</span>
              </td>
              <td>{{ isVideo(r.fileName) ? "영상" : "이미지" }}</td>
              <td class="text-left break-all">{{ r.fileName }}</td>
              <td>{{ r.dispTime }}초</td>
              <td @click.stop>
                <button type="button" class="tp-btn tp-btn--sm" :disabled="i === 0" title="위로" @click="move(i, -1)">▲</button>
                <button type="button" class="tp-btn tp-btn--sm ml-1" :disabled="i === rows.length - 1" title="아래로" @click="move(i, 1)">▼</button>
              </td>
            </tr>
          </tbody>
        </table>
        <ul class="tp-help">
          <li>미리보기 없음 : 이 화면으로 올리지 않은 예전 파일입니다 (배포로 따로 넣은 파일).</li>
          <li>표시 시간 : 이미지는 다음 화면으로 넘어가는 시간, 영상은 영상 길이(초)입니다. 영상을 올리면 길이가 자동으로 들어갑니다.</li>
          <li>순번은 저장할 때 1부터 다시 매겨집니다.</li>
        </ul>
      </div>

      <!-- ===== 등록 · 수정 ===== -->
      <div class="tp-panel">
        <div class="tp-panel__head">
          <span class="font-bold">{{ formTitle }}</span>
        </div>
        <div v-if="!searched || !editing" class="tp-empty">
          {{ searched ? "왼쪽에서 로고나 대기화면을 고르거나 + 등록을 누르세요." : "" }}
        </div>
        <div v-else class="tp-gform">
          <div class="tp-row items-start">
            <label class="tp-row__label">{{ form.kind === "logo" ? "로고 이미지" : "파일" }}<span class="text-red-500"> *</span></label>
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <input :value="form.fileName" type="text" class="tp-input flex-1" readonly placeholder="파일선택을 누르세요" />
                <label class="tp-btn cursor-pointer">
                  파일선택
                  <input type="file" :accept="accept" class="hidden" @change="onFile" />
                </label>
              </div>
              <div class="tp-guide">{{ guide }}</div>
              <div v-if="form.size" class="tp-guide" :class="{ 'text-amber-600': !sizeOk }">
                올린 {{ isVideo(form.fileName) ? "영상" : "이미지" }} {{ form.size.w }}×{{ form.size.h }}px{{ sizeOk ? "" : " · 권장 크기와 달라 화면에 잘리거나 늘어날 수 있습니다" }}
              </div>
              <div class="tp-preview" :class="{ 'tp-preview--logo': form.kind === 'logo' }">
                <video v-if="form.preview && isVideo(form.fileName)" :src="form.preview" controls muted></video>
                <img v-else-if="form.preview" :src="form.preview" alt="" />
                <span v-else class="text-xs text-gray-400">{{ previewText }}</span>
              </div>
            </div>
          </div>
          <div v-if="form.kind === 'intro'" class="tp-row">
            <label class="tp-row__label">표시 시간<span class="text-red-500"> *</span></label>
            <input v-model="form.dispTime" type="text" inputmode="numeric" class="tp-input w-24 text-right" :class="{ 'is-error': timeError }" />
            <span class="text-sm">초 (1~3600{{ isVideo(form.fileName) ? ", 영상 길이" : "" }})</span>
          </div>
          <div class="flex justify-end gap-2 mt-4">
            <button v-if="form.exists" type="button" class="tp-btn" @click="deleteItem">삭제</button>
            <button type="button" class="tp-btn tp-btn--primary" @click="saveItem">저장</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { useStore } from "vuex";
import Swal from "sweetalert2";

import PageName from "@/components/pageName.vue";
import PickStore from "@/components/pickStore.vue";
import { insertPageLog } from "@/customFunc/customFunc";
import {
  tpDeleteIdleImage,
  tpDeployIdle,
  tpGetIdleImages,
  tpSaveIdleImage,
  tpSaveIdleOrder,
  tpUploadIdleImage,
  tpViewIdleImage,
} from "@/api/master";
import { isRealStore } from "./MST37_tpCommon";

const store = useStore();
const userData = store.state.userData;
const warn = (text) => Swal.fire({ title: "경고", text, icon: "warning", confirmButtonText: "확인" });
const fail = (title, e) => Swal.fire({ title, text: e?.message || String(e), icon: "error", confirmButtonText: "확인" });
const done = (title) => Swal.fire({ title, icon: "success", confirmButtonText: "확인" });

const OPER = { logo: 100, intro: 101 };
const MAX_IMAGE = 1024 * 1024; // 1MB
const MAX_VIDEO = 30 * 1024 * 1024; // 30MB
const KIND = {
  logo: {
    sizes: [{ w: 500, h: 150 }],
    exts: ["jpg", "jpeg", "png"],
    accept: ".jpg,.jpeg,.png,image/jpeg,image/png",
    guide: "권장 500×150px · jpg, png · 용량 1MB 이하",
  },
  intro: {
    sizes: [
      { w: 1920, h: 1200 },
      { w: 1920, h: 1080 },
      { w: 1200, h: 1920 },
    ],
    exts: ["jpg", "jpeg", "png", "mp4"],
    accept: ".jpg,.jpeg,.png,.mp4,image/jpeg,image/png,video/mp4",
    guide: "권장 가로 1920×1200px 또는 1920×1080px, 세로 테마 매장은 1200×1920px · 이미지 jpg, png 1MB 이하 · 영상 mp4 30MB 이하 (wmv 불가)",
  },
};
const isVideo = (name) => /\.mp4$/i.test(String(name || ""));

onMounted(() => insertPageLog(store.state.activeTab2));

const groupCd = ref(userData.lngStoreGroup);
const storeCd = ref("-1");
const searched = ref(false);
const logo = ref(null); // { seq, fileName }
const rows = ref([]); // 인트로 { seq, dispTime, fileName }
const savedOrder = ref([]); // 조회 당시 순번 순서
const orderChanged = computed(() => rows.value.map((r) => r.seq).join(",") !== savedOrder.value.join(","));

/* ---------- 미리보기 (파일 이름 → blob 주소) ---------- */
const thumbs = reactive({});
const thumbFailed = reactive({});
const urls = new Set();
const keepUrl = (u) => (urls.add(u), u);
const clearThumbs = () => {
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls.clear();
  Object.keys(thumbs).forEach((k) => delete thumbs[k]);
  Object.keys(thumbFailed).forEach((k) => delete thumbFailed[k]);
};
onBeforeUnmount(clearThumbs);

const loadThumb = async (fileName) => {
  if (!fileName || thumbs[fileName] || thumbFailed[fileName]) return thumbs[fileName] || "";
  try {
    const res = await tpViewIdleImage(storeCd.value, fileName);
    const blob = res.data;
    const type = String(blob?.type || "");
    if (!(blob instanceof Blob) || !(type.startsWith("image/") || type.startsWith("video/"))) throw new Error("no file");
    thumbs[fileName] = keepUrl(URL.createObjectURL(blob));
  } catch {
    thumbFailed[fileName] = true;
  }
  return thumbs[fileName] || "";
};

/* ---------- 매장 · 조회 ---------- */
const askDiscard = async (text) => {
  if (!orderChanged.value && !formDirty.value) return true;
  const r = await Swal.fire({
    title: "저장하지 않은 내용이 있습니다.",
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "버리기",
    cancelButtonText: "취소",
  });
  return r.isConfirmed;
};

const onStore = async (e) => {
  const next = String(e);
  if (next === String(storeCd.value)) return;
  storeCd.value = next;
  logo.value = null;
  rows.value = [];
  savedOrder.value = [];
  searched.value = false;
  closeForm();
  clearThumbs();
};

const searchButton = async (opts = {}) => {
  if (!isRealStore(storeCd.value)) return warn("매장을 선택하세요.");
  if (!opts.force && !(await askDiscard("버리고 다시 조회할까요?"))) return;
  try {
    store.state.loading = true;
    const res = await tpGetIdleImages(groupCd.value, storeCd.value);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    const list = (res.data.list || []).map((a) => ({
      oper: Number(a.lngOperType),
      seq: Number(a.lngSeq),
      dispTime: String(a.lngDispTime ?? ""),
      fileName: String(a.strName ?? ""),
    }));
    const l = list.find((a) => a.oper === OPER.logo);
    logo.value = l ? { seq: l.seq, fileName: l.fileName } : null;
    rows.value = list.filter((a) => a.oper === OPER.intro).map(({ seq, dispTime, fileName }) => ({ seq, dispTime, fileName }));
    savedOrder.value = rows.value.map((r) => r.seq);
    searched.value = true;
    if (!opts.keepForm) closeForm();
    if (logo.value) loadThumb(logo.value.fileName);
    rows.value.filter((r) => !isVideo(r.fileName)).forEach((r) => loadThumb(r.fileName));
  } catch (e) {
    fail("조회가 실패되었습니다.", e);
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 순서 (대기화면만) ---------- */
const move = (i, d) => {
  const j = i + d;
  if (j < 0 || j >= rows.value.length) return;
  const list = [...rows.value];
  [list[i], list[j]] = [list[j], list[i]];
  rows.value = list;
};

const saveOrder = async () => {
  if (!orderChanged.value) return;
  try {
    store.state.loading = true;
    const res = await tpSaveIdleOrder(groupCd.value, storeCd.value, rows.value.map((r) => r.seq));
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    store.state.loading = false;
    await done("순서를 저장했습니다.");
    await searchButton({ force: true });
  } catch (e) {
    fail("순서 저장이 실패되었습니다.", e);
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 등록 · 수정 ---------- */
// kind : logo | intro, exists : 이미 저장된 행인지 (삭제 버튼)
const emptyForm = (kind = "intro") => ({ kind, exists: false, seq: 0, fileName: "", dispTime: "15", preview: "", size: null, loading: false });
const form = ref(emptyForm());
const editing = ref(false);
const formOrigin = ref("");
const formKey = (f) => `${f.kind}|${f.fileName}|${f.dispTime}`;
const formDirty = computed(() => editing.value && formKey(form.value) !== formOrigin.value);
const formTitle = computed(() => {
  if (form.value.kind === "logo") return form.value.exists ? "로고 변경" : "로고 등록";
  return form.value.exists ? "대기화면 수정" : "대기화면 등록";
});
const accept = computed(() => KIND[form.value.kind].accept);
const guide = computed(() => KIND[form.value.kind].guide);
const previewText = computed(() => {
  if (form.value.loading) return "불러오는 중…";
  return form.value.fileName ? "미리보기 없음" : "파일 없음";
});
const timeError = computed(() => {
  if (form.value.kind !== "intro") return false;
  const t = String(form.value.dispTime).trim();
  return !/^\d+$/.test(t) || Number(t) < 1 || Number(t) > 3600;
});
const sizeOk = computed(() => {
  const s = form.value.size;
  return !s || KIND[form.value.kind].sizes.some((z) => z.w === s.w && z.h === s.h);
});

const openForm = (f) => {
  form.value = f;
  formOrigin.value = formKey(f);
  editing.value = true;
};
const closeForm = () => {
  form.value = emptyForm();
  formOrigin.value = "";
  editing.value = false;
};

// 저장된 영상은 고를 때 받아서 미리보기
const fillPreview = async (fileName) => {
  if (thumbs[fileName] || thumbFailed[fileName]) return;
  form.value = { ...form.value, loading: true };
  const url = await loadThumb(fileName);
  if (form.value.fileName === fileName) form.value = { ...form.value, preview: url, loading: false };
};

const pickLogo = async () => {
  if (editing.value && form.value.kind === "logo") return;
  if (formDirty.value && !(await askDiscard("입력 중인 내용을 버릴까요?"))) return;
  const l = logo.value;
  openForm(l ? { ...emptyForm("logo"), exists: true, seq: l.seq, fileName: l.fileName, dispTime: "0", preview: thumbs[l.fileName] || "" } : { ...emptyForm("logo"), dispTime: "0" });
};

const newIntro = async () => {
  if (formDirty.value && !(await askDiscard("입력 중인 내용을 버리고 새로 등록할까요?"))) return;
  openForm(emptyForm("intro"));
};

const pickIntro = async (r) => {
  if (editing.value && form.value.kind === "intro" && form.value.seq === r.seq) return;
  if (formDirty.value && !(await askDiscard("입력 중인 내용을 버릴까요?"))) return;
  openForm({ ...emptyForm("intro"), exists: true, seq: r.seq, fileName: r.fileName, dispTime: r.dispTime, preview: thumbs[r.fileName] || "" });
  if (isVideo(r.fileName)) fillPreview(r.fileName);
};

// 이미지 : 가로·세로 / 영상 : 가로·세로·길이(초)
const readMedia = (url, video) =>
  new Promise((resolve) => {
    if (video) {
      const v = document.createElement("video");
      v.preload = "metadata";
      v.onloadedmetadata = () => resolve({ w: v.videoWidth, h: v.videoHeight, sec: v.duration });
      v.onerror = () => resolve(null);
      v.src = url;
    } else {
      const img = new Image();
      img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => resolve(null);
      img.src = url;
    }
  });

const onFile = async (ev) => {
  const input = ev.target;
  const file = input.files && input.files[0];
  input.value = "";
  if (!file) return;
  const kind = form.value.kind;
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!KIND[kind].exts.includes(ext)) {
    return warn(kind === "logo" ? "jpg, png 이미지만 올릴 수 있습니다." : "jpg, png 이미지나 mp4 영상만 올릴 수 있습니다.");
  }
  const video = ext === "mp4";
  if (file.size > (video ? MAX_VIDEO : MAX_IMAGE)) {
    return warn(`이 파일은 제한된 크기(${video ? "30MB" : "1MB"})를 넘어 올릴 수 없습니다.`);
  }
  try {
    store.state.loading = true;
    const res = await tpUploadIdleImage(storeCd.value, kind, file);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    const url = keepUrl(URL.createObjectURL(file));
    const name = String(res.data.FILE_NAME);
    thumbs[name] = url;
    const m = await readMedia(url, video);
    const next = { ...form.value, fileName: name, preview: url, size: m ? { w: m.w, h: m.h } : null };
    if (video && m && Number.isFinite(m.sec) && m.sec > 0) next.dispTime = String(Math.min(3600, Math.max(1, Math.ceil(m.sec))));
    form.value = next;
  } catch (e) {
    fail("파일을 올리지 못했습니다.", e);
  } finally {
    store.state.loading = false;
  }
};

const saveItem = async () => {
  const f = form.value;
  if (!f.fileName) return warn("파일을 올려 주세요.");
  if (timeError.value) return warn("표시 시간은 1~3600초로 넣어 주세요.");
  try {
    store.state.loading = true;
    const res = await tpSaveIdleImage(
      groupCd.value,
      storeCd.value,
      OPER[f.kind],
      f.seq,
      f.kind === "logo" ? "0" : String(f.dispTime).trim(),
      f.fileName
    );
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    const seq = Number(res.data.SEQ);
    store.state.loading = false;
    await done("저장했습니다.");
    closeForm();
    await searchButton({ force: true });
    if (f.kind === "logo") pickLogo();
    else {
      const saved = rows.value.find((r) => r.seq === seq);
      if (saved) pickIntro(saved);
    }
  } catch (e) {
    fail("저장이 실패되었습니다.", e);
  } finally {
    store.state.loading = false;
  }
};

const deleteItem = async () => {
  const f = form.value;
  if (!f.exists) return;
  const r = await Swal.fire({
    title: f.kind === "logo" ? "로고를 삭제할까요?" : "이 대기화면을 삭제할까요?",
    text: f.kind === "logo" ? "테이블POS 메뉴 화면에서 로고가 빠집니다." : "테이블POS 대기화면에서 빠집니다.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "삭제",
    cancelButtonText: "취소",
  });
  if (!r.isConfirmed) return;
  try {
    store.state.loading = true;
    const res = await tpDeleteIdleImage(groupCd.value, storeCd.value, OPER[f.kind], f.seq);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    store.state.loading = false;
    await Swal.fire({ title: "삭제했습니다.", text: "삭제는 POS 환경수신으로 반영됩니다 (태블릿에 적용은 필요 없음).", icon: "success", confirmButtonText: "확인" });
    closeForm();
    await searchButton({ force: true });
  } catch (e) {
    fail("삭제가 실패되었습니다.", e);
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 태블릿에 적용 (배포) ---------- */
const deploy = async () => {
  if (!searched.value || !isRealStore(storeCd.value)) return warn("매장을 고르고 조회를 눌러 주세요.");
  if (orderChanged.value || formDirty.value) return warn("저장하지 않은 내용이 있습니다. 저장(또는 순서 저장)한 뒤 적용해 주세요.");
  if (!logo.value && rows.value.length === 0) return warn("등록된 로고 · 대기화면이 없습니다.");
  const r = await Swal.fire({
    title: "태블릿에 적용할까요?",
    html: "이 매장에 아직 배포되지 않은 로고 · 대기화면 파일을<br/>배포등록(위치 TablePosImage)에 1건으로 올립니다.<br/>대상은 이 매장 1곳입니다.",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "적용",
    cancelButtonText: "취소",
  });
  if (!r.isConfirmed) return;
  try {
    store.state.loading = true;
    const res = await tpDeployIdle(groupCd.value, storeCd.value, userData?.lngSequence);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    store.state.loading = false;
    if (Number(res.data.COUNT) > 0) {
      await Swal.fire({
        title: "태블릿에 적용했습니다.",
        html: `배포 번호 ${res.data.PATCH_CD} · 파일 ${res.data.COUNT}개<br/><span style="font-size:0.85em;color:#6b7280">${res.data.FILES}</span><br/>배포를 받고 POS 환경수신까지 한 뒤, 태블릿 앱을 다시 켜거나 대기화면을 터치하면 바뀝니다.`,
        icon: "success",
        confirmButtonText: "확인",
      });
    } else {
      await Swal.fire({ title: res.data.RESULT_NM, text: "삭제 · 순서 · 표시 시간 변경은 POS 환경수신으로 반영됩니다.", icon: "info", confirmButtonText: "확인" });
    }
  } catch (e) {
    fail("태블릿에 적용하지 못했습니다.", e);
  } finally {
    store.state.loading = false;
  }
};
</script>

<style scoped>
@import "./MST37_tp.css";
.tp-body {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  gap: 1rem;
  margin-top: 0.75rem;
}
.tp-panel {
  height: 70vh;
  overflow: auto;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
}
.tp-panel__head {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
}
.tp-panel .tp-table th {
  top: 2.9rem;
}
.tp-thumb {
  width: 6.5rem;
  height: 4.3rem;
  object-fit: contain;
  background: #f3f4f6;
  border-radius: 0.25rem;
  margin: 0 auto;
}
.tp-gform {
  padding: 0.75rem;
}
.tp-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}
.tp-row__label {
  width: 6rem;
  flex-shrink: 0;
  font-weight: 600;
  font-size: 0.85rem;
}
.tp-guide {
  margin-top: 0.3rem;
  font-size: 0.75rem;
  color: #6b7280;
}
.tp-preview {
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 14rem;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
}
.tp-preview img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.tp-panel__head--sub {
  position: static;
  border-top: 1px solid #e5e7eb;
}
.tp-logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 4.5rem;
  padding: 0.5rem 0.75rem;
}
.tp-logo.is-selected {
  background: #eff6ff;
}
.tp-logo__img {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 10rem;
  height: 3rem;
  object-fit: contain;
  background: #f3f4f6;
  border-radius: 0.25rem;
  flex-shrink: 0;
}
.tp-thumb--video {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  color: #fff;
  background: #374151;
}
.tp-preview video {
  max-width: 100%;
  max-height: 100%;
}
.tp-preview--logo {
  height: 7rem;
}
.tp-btn:disabled {
  opacity: 0.4;
  cursor: default;
}
.tp-btn--primary {
  background: #1d4ed8;
  border-color: #1d4ed8;
  color: #fff;
}
.tp-btn--primary:hover {
  background: #1e40af;
}
.tp-help {
  margin: 0.75rem;
  padding-left: 1rem;
  list-style: disc;
  font-size: 0.72rem;
  color: #6b7280;
  line-height: 1.6;
}
</style>
