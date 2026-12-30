/*--############################################################################
# Filename : MST37_073INS.vue
# Description : 마스터관리 > 메뉴 마스터 > 메뉴 등록 관리 (테이블POS 메뉴 관리)
#               테이블포스 오피스 입력 가이드(12-office-input-guide)에 있는 값만 다룸. 탭오더에만 있는 기능은 넣지 않음
#               매장은 위에서 한 번만 고름. 화면 탭 [메뉴] [로고·대기화면]
#               [메뉴] 왼쪽 메뉴 목록 → 오른쪽 탭 (이름은 탭오더 메뉴 등록 관리와 같게)
#                 상품 기본정보 : 맵기·뱃지·19세·정가 (lngType 1, MST37_075INS) + 주문 조건 (lngType 0·2, MST37_076INS)
#                 상품 상세정보 : 요약 설명 (다국어 9) / 상품 고시정보 : 원산지 13 · 영양정보 11 / 팝업정보 : 안내 팝업 10 (MST37_077INS)
#                 추천상품 : 메뉴에 추천 그룹 붙이기 (lngType 3) + 그룹 만들기·수정 팝업 (slsConTable, MST37_078INS)
#               [로고·대기화면] MST37_tpIdlePanel (MST37_079INS 와 같은 내용)
#               저장은 기존 화면과 같은 API. 기존 화면(074~079)은 그대로 둠
# Date : 2026-09-03 (2026-12-14 테이블POS 메뉴 속성 화면들을 한 화면으로 모음)
################################################################################*/
<template>
  <div class="tp">
    <div class="flex justify-between items-center w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center mr-9 space-x-2 pr-5">
        <button @click="searchButton" class="button search md:w-auto w-14">조회</button>
        <button v-if="section === 'menu'" @click="saveMenu" class="button save md:w-auto w-14">저장</button>
        <button v-else type="button" class="button save md:w-auto" @click="deployIdle">태블릿에 적용</button>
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
      <template v-if="section === 'menu'">
        <div class="tp-cond__item">
          <span class="tp-label">대분류</span>
          <select v-model="filterMain" class="tp-input w-36" @change="filterSub = ''">
            <option value="">전체</option>
            <option v-for="g in mainGroups" :key="g.GroupCd" :value="String(g.GroupCd)">{{ g.majorGroupNm }}</option>
          </select>
        </div>
        <div class="tp-cond__item">
          <span class="tp-label">중분류</span>
          <select v-model="filterSub" class="tp-input w-36">
            <option value="">전체</option>
            <option v-for="g in subGroupsOfMain" :key="g.sublngMajor + '_' + g.GroupCd" :value="String(g.GroupCd)">
              {{ g.subGroupNm }}
            </option>
          </select>
        </div>
        <div class="tp-cond__item">
          <span class="tp-label">메뉴</span>
          <input v-model="filterText" type="text" class="tp-input w-44" placeholder="메뉴코드 / 메뉴명" />
        </div>
        <div class="tp-cond__item">
          <span class="tp-label">설정</span>
          <select v-model="filterSet" class="tp-input w-36">
            <option value="">전체</option>
            <option value="any">설정된 메뉴만</option>
            <option value="none">설정 안 된 메뉴만</option>
          </select>
        </div>
      </template>
    </div>

    <!-- 화면 탭 -->
    <div class="tp-sections">
      <button type="button" class="tp-section" :class="{ 'is-active': section === 'menu' }" @click="openSection('menu')">메뉴</button>
      <button type="button" class="tp-section" :class="{ 'is-active': section === 'idle' }" @click="openSection('idle')">
        로고·대기화면
      </button>
    </div>

    <!-- ===================== 메뉴 ===================== -->
    <div v-show="section === 'menu'" class="tp-body">
      <!-- 메뉴 목록 -->
      <div class="tp-list">
        <table class="tp-table">
          <thead>
            <tr>
              <th class="w-24">메뉴코드</th>
              <th>메뉴명</th>
              <th class="w-20">판매가</th>
              <th class="w-12" title="맵기 · 뱃지 · 19세 · 정가">표시</th>
              <th class="w-12" title="주문 조건">조건</th>
              <th class="w-12" title="상품 요약 · 상세 설명">상세</th>
              <th class="w-12" title="원산지 · 영양정보">고시</th>
              <th class="w-12" title="추천 그룹">추천</th>
              <th class="w-12" title="안내 팝업">팝업</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="viewMenus.length === 0">
              <td colspan="9" class="tp-empty">
                {{ searched ? "조회된 메뉴가 없습니다." : "매장을 고르고 조회 버튼을 눌러 주세요." }}
              </td>
            </tr>
            <tr
              v-for="m in viewMenus"
              :key="m.menuCd"
              class="cursor-pointer"
              :class="{ 'is-selected': cur && cur.menuCd === m.menuCd }"
              @click="pickMenu(m)">
              <td>{{ m.menuCd }}</td>
              <td class="text-left">{{ m.menuNm }}<span v-if="m.inactive" class="tp-off">미사용</span></td>
              <td class="text-right">{{ formatPrice(m.lngPrice) }}</td>
              <td><span v-if="hasDisp(m.menuCd)" class="tp-dot">●</span></td>
              <td><span v-if="hasOrder(m.menuCd)" class="tp-dot">●</span></td>
              <td><span v-if="hasText(m.menuCd, 9) || hasText(m.menuCd, 6)" class="tp-dot">●</span></td>
              <td><span v-if="hasText(m.menuCd, 13) || hasText(m.menuCd, 11)" class="tp-dot">●</span></td>
              <td>{{ (linkMap.get(m.menuCd) || []).length || "" }}</td>
              <td><span v-if="hasText(m.menuCd, 10)" class="tp-dot">●</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 메뉴 입력 -->
      <div class="tp-editor">
        <div v-if="!cur" class="tp-empty text-center">
          {{ searched ? "왼쪽에서 메뉴를 고르세요." : "매장을 고르고 조회 버튼을 눌러 주세요." }}
        </div>
        <template v-else>
          <div class="tp-editor__head">
            <div>
              <span class="font-bold">{{ cur.menuCd }} {{ cur.menuNm }}</span>
              <span v-if="cur.inactive" class="tp-off">미사용</span>
              <span class="text-sm text-gray-500 ml-2">{{ cur.majorGroupNm }} &gt; {{ cur.subGroupNm }} · 판매가 {{ formatPrice(cur.lngPrice) }}원</span>
            </div>
            <span v-if="dirty" class="tp-changed">저장 전</span>
          </div>
          <div class="tp-tabs">
            <button
              v-for="t in TABS"
              :key="t.key"
              type="button"
              class="tp-tab"
              :class="{ 'is-active': tab === t.key }"
              @click="tab = t.key">
              {{ t.label }}<span v-if="tabError(t.key)" class="tp-tab__err">!</span>
            </button>
          </div>

          <!-- 상품 기본정보 -->
          <div v-show="tab === 'basic'" class="tp-form">
            <div class="tp-form__row">
              <label class="tp-form__label">메뉴 이미지</label>
              <div class="tp-form__field">
                <img v-if="cur.imageFile && !imgBroken" :src="menuImageUrl" class="tp-menu-img" alt="메뉴 이미지" @error="imgBroken = true" />
                <span v-else class="text-sm text-gray-500">등록된 이미지가 없습니다.</span>
                <div v-if="!nameReadOnly" class="mt-1">
                  <button type="button" class="whitebutton" @click="imgInput && imgInput.click()">
                    {{ cur.imageFile ? "이미지 바꾸기" : "이미지 등록" }}
                  </button>
                  <input ref="imgInput" type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" class="hidden" @change="onImagePicked" />
                </div>
                <p class="tp-note">
                  PNG · JPG. 고르면 1792×1344 크기(비율 유지, 빈 곳은 흰색)의 JPG 로 맞춰 바로 올립니다. 위 [저장]과는 따로 저장됩니다.
                  메뉴 코드 등록의 이미지와 같은 파일입니다. 이미지를 없애는 것은 메뉴 코드 등록에서 합니다.
                </p>
              </div>
            </div>
            <div class="tp-form__row">
              <label class="tp-form__label">메뉴명 번역</label>
              <div class="tp-form__field">
                <div v-for="l in NAME_LANGS" :key="'nm' + l.id" class="tp-name-row">
                  <span class="tp-name-row__lang">{{ l.label }}</span>
                  <input v-model="f.nameTr[l.id]" type="text" maxlength="100" class="tp-input flex-1" :disabled="!nameReady || nameReadOnly" />
                </div>
                <p v-if="nameError" class="tp-warn-text">{{ nameError }}</p>
                <p class="tp-note">
                  외국어를 고른 손님에게 보이는 메뉴명입니다. 비워 두면 한국어 메뉴명이 나옵니다. 다국어관리 화면의 메뉴명과 같은 값입니다.
                  <template v-if="isCommonMenu"> 브랜드 공통 메뉴라 모든 매장에 함께 적용됩니다.</template>
                  <template v-if="nameReadOnly"> 매장 계정에서는 볼 수만 있습니다.</template>
                </p>
              </div>
            </div>
            <div class="tp-form__row">
              <label class="tp-form__label">상품 정가</label>
              <div class="tp-form__field">
                <input v-model.trim="f.listPrice" v-bind="numAttr(f.listPrice)" class="!w-28" /> 원
                <p class="tp-note">판매가보다 클 때만 판매가 옆에 취소선 정가로 보입니다. 결제 금액은 판매가입니다.</p>
                <p v-if="listPriceHidden" class="tp-warn-text">정가가 판매가 이하라 태블릿에 보이지 않습니다.</p>
              </div>
            </div>
            <div class="tp-form__row">
              <label class="tp-form__label">상품 특성</label>
              <div class="tp-form__field">
                <label class="tp-check"><input type="checkbox" v-model="f.adult" />19세 표시</label>
                <span class="tp-label ml-5 mr-1">맵기</span>
                <select v-model.number="f.spicy" class="tp-input w-24">
                  <option v-for="n in SPICY" :key="n" :value="n">{{ n === 0 ? "없음" : n + "단계" }}</option>
                </select>
                <p class="tp-note">19세는 메뉴명 끝 빨간 '19', 맵기는 고추 아이콘 수로 보입니다. 표시만 바뀝니다 (테마2).</p>
              </div>
            </div>
            <div class="tp-form__row">
              <label class="tp-form__label">뱃지</label>
              <div class="tp-form__field">
                <div class="tp-chips">
                  <button
                    v-for="t in tags"
                    :key="t.code"
                    type="button"
                    class="tp-chip"
                    :class="{ 'is-on': f.tags.includes(t.code) }"
                    @click="toggleTag(t.code)">
                    <span v-if="f.tags.includes(t.code)" class="tp-chip__no">{{ f.tags.indexOf(t.code) + 1 }}</span>
                    {{ t.name }}
                  </button>
                  <button
                    v-for="c in unknownTags"
                    :key="'u' + c"
                    type="button"
                    class="tp-chip is-unknown"
                    title="이름이 없는 뱃지 코드라 태블릿에 보이지 않습니다. 누르면 뺍니다."
                    @click="toggleTag(c)">
                    {{ c }} (이름 없음)
                  </button>
                  <span v-if="tags.length === 0" class="tp-note">등록된 뱃지가 없습니다. [뱃지 관리]에서 먼저 만드세요.</span>
                </div>
                <p class="tp-note">누른 순서대로 메뉴 사진 왼쪽 위에 보입니다. 메뉴당 2개 안팎을 권합니다.</p>
              </div>
            </div>
            <div class="tp-form__row">
              <label class="tp-form__label">주문 수량</label>
              <div class="tp-form__field">
                <span class="mr-1">최소</span>
                <input v-model.trim="f.minQty" v-bind="numAttr(f.minQty, maxError || onlyOneError)" /> 개
                <span class="ml-5 mr-1">한 번에 최대</span>
                <input v-model.trim="f.maxQty" v-bind="numAttr(f.maxQty, maxError)" /> 개
                <p class="tp-note">최소는 주문 버튼에서, 최대는 담을 때 막습니다. 장바구니만 셉니다.</p>
              </div>
            </div>
            <div class="tp-form__row">
              <label class="tp-form__label">인분</label>
              <div class="tp-form__field">
                <input v-model.trim="f.serving" v-bind="numAttr(f.serving)" /> 인분
                <p class="tp-note">이 메뉴 1개가 몇 인분인지. 매장 설정 '주문당 최소 인분'과 함께 쓰입니다.</p>
              </div>
            </div>
            <div class="tp-form__row">
              <label class="tp-form__label">필요주문금액설정</label>
              <div class="tp-form__field">
                <label class="tp-check mr-4"><input type="radio" v-model="f.needUse" :value="true" />사용함</label>
                <label class="tp-check"><input type="radio" v-model="f.needUse" :value="false" />사용 안함</label>
                <div v-if="f.needUse" class="mt-1">
                  <input v-model.trim="f.needAmt" v-bind="numAttr(f.needAmt, needAmtError)" class="!w-28" /> 원 이상
                  <select v-model="f.amtScope" class="tp-input w-44 ml-2">
                    <option value="">이전 주문 + 장바구니</option>
                    <option value="1">장바구니만</option>
                  </select>
                </div>
                <p class="tp-note">주문금액이 이 금액 이상이어야 이 메뉴를 주문할 수 있습니다. 이 메뉴 자신의 금액은 빼고 셉니다.</p>
              </div>
            </div>
            <div class="tp-form__row">
              <label class="tp-form__label">필요주문금액예외</label>
              <div class="tp-form__field">
                <label class="tp-check mr-4"><input type="radio" v-model="f.excludeAmt" :value="true" />사용함</label>
                <label class="tp-check"><input type="radio" v-model="f.excludeAmt" :value="false" />사용 안함</label>
                <p class="tp-note">사용하면 이 메뉴 금액은 다른 메뉴의 필요 주문금액 계산에 넣지 않습니다 (예: 주류).</p>
              </div>
            </div>
            <div class="tp-form__row">
              <label class="tp-form__label">구매 조건</label>
              <div class="tp-form__field">
                <div class="tp-line">
                  <label class="tp-check"><input type="checkbox" v-model="f.onlyOne" />1개만 주문가능</label>
                  <label class="tp-check"><input type="checkbox" v-model="f.event" />이벤트 중복 참여 불가</label>
                </div>
                <div class="tp-line">
                  <label class="tp-check"><input type="checkbox" v-model="f.perUse" />객수 기준</label>
                  <template v-if="f.perUse">
                    <input v-model.trim="f.perPerson" v-bind="numAttr(f.perPerson, perError)" /> 인당 1개
                  </template>
                </div>
                <div class="tp-line">
                  <label class="tp-check"><input type="checkbox" v-model="f.parentUse" />상위 메뉴 주문 필수(리필)</label>
                  <select v-if="f.parentUse" v-model="f.parent" class="tp-input w-[20rem]" :class="{ 'is-error': parentError }">
                    <option value="">상위 메뉴 선택</option>
                    <option v-if="f.parent && !parentOptions.some((m) => m.menuCd === f.parent)" :value="f.parent">
                      {{ menuLabelOf(f.parent) }} ({{ placedSet ? "배치에 없음" : "목록에 없음" }})
                    </option>
                    <option v-for="m in parentOptions" :key="m.menuCd" :value="m.menuCd">{{ m.menuCd }} {{ m.menuNm }}</option>
                  </select>
                </div>
                <p class="tp-note">
                  1개만: 한 주문에 1개까지 · 이벤트: 이벤트 메뉴끼리는 테이블당 한 가지만 · 객수 기준: 좌석 인원 ÷ n 개까지(이전 주문 포함) ·
                  상위 메뉴: 그 메뉴를 먼저(또는 함께) 주문해야 주문 가능
                </p>
              </div>
            </div>
            <p v-if="basicError" class="tp-err">{{ basicError }}</p>
            <p class="tp-note mt-2">주문 조건은 손님 화면에서만 검사합니다. 안내 문구는 앱에 들어 있어 따로 넣지 않습니다.</p>
          </div>

          <!-- 상품 상세정보 -->
          <div v-show="tab === 'detail'" class="tp-form">
            <div v-for="l in TP_LANGS" :key="l.id" class="tp-form__row">
              <label class="tp-form__label">상품 요약 ({{ LANG_SHORT[l.id] }})</label>
              <div class="tp-form__field">
                <textarea v-model="f.text[l.id][9]" rows="2" class="tp-input w-full" :class="{ 'is-error': errFor(l.id, 9) }"></textarea>
                <div class="tp-count">{{ f.text[l.id][9].length }}자</div>
                <p v-if="errFor(l.id, 9)" class="tp-err">{{ errFor(l.id, 9) }}</p>
              </div>
            </div>
            <p class="tp-note">
              테마2 메뉴 목록에서 메뉴명 아래에 최대 2줄로 보입니다 (20~30자 권장). 손님이 고른 언어 → 영어 → 한국어 순으로 보이니 한국어는 꼭 넣으세요.
            </p>
            <div v-for="l in TP_LANGS" :key="'d' + l.id" class="tp-form__row">
              <label class="tp-form__label">상세 설명 ({{ LANG_SHORT[l.id] }})</label>
              <div class="tp-form__field">
                <textarea v-model="f.text[l.id][6]" rows="4" class="tp-input w-full" :class="{ 'is-error': errFor(l.id, 6) }"></textarea>
                <div class="tp-count">{{ finalText(l.id, 6).length }}자</div>
                <p v-if="errFor(l.id, 6)" class="tp-err">{{ errFor(l.id, 6) }}</p>
              </div>
            </div>
            <p class="tp-note">
              손님이 메뉴를 누르면 주문 화면에 나오는 긴 설명입니다. 손님이 고른 언어 → 영어 → 한국어 순으로 보이고, 하나도 없으면 메뉴 코드 등록의
              '메뉴설명'이 보입니다. 테마2는 줄바꿈과 html 태그(&lt;b&gt;, &lt;br&gt;, &lt;font color="#RRGGBB"&gt; 등 기본 태그)를 그대로 표시하고, 기본
              테마는 글자 그대로 보입니다. 줄바꿈 · 태그를 포함해 10,000자까지 넣을 수 있습니다.
            </p>
          </div>

          <!-- 상품 고시정보 -->
          <div v-show="tab === 'notice'" class="tp-form">
            <div class="tp-langs">
              <button
                v-for="l in TP_LANGS"
                :key="l.id"
                type="button"
                class="tp-lang"
                :class="{ 'is-active': lang === l.id }"
                @click="lang = l.id">
                {{ l.label }}<span v-if="finalText(l.id, 13) || finalText(l.id, 11)" class="tp-dot ml-1">●</span>
              </button>
            </div>
            <div v-for="t in [13, 11]" :key="t" class="tp-form__row">
              <label class="tp-form__label">{{ t === 13 ? "원산지" : "영양정보" }} ({{ LANG_SHORT[lang] }})</label>
              <div class="tp-form__field">
                <div v-for="(r, i) in f.text[lang][t]" :key="i" class="tp-kv">
                  <input v-model="r.k" type="text" class="tp-input w-40" :placeholder="t === 13 ? '돼지고기(등심)' : '열량'" />
                  <span>:</span>
                  <input v-model="r.v" type="text" class="tp-input flex-1" :placeholder="t === 13 ? '국내산' : '450kcal'" />
                  <button type="button" class="tp-btn tp-btn--sm" :disabled="i === 0" @click="moveKv(t, i)">▲</button>
                  <button type="button" class="tp-btn tp-btn--sm" @click="f.text[lang][t].splice(i, 1)">삭제</button>
                </div>
                <button type="button" class="tp-btn tp-btn--sm" @click="f.text[lang][t].push({ k: '', v: '' })">+ 줄 추가</button>
                <button
                  v-if="lang !== 0 && f.text[lang][t].length === 0 && f.text[0][t].length > 0"
                  type="button"
                  class="tp-btn tp-btn--sm ml-1"
                  @click="f.text[lang][t] = f.text[0][t].map((x) => ({ k: x.k, v: '' }))">
                  한국어 항목 복사
                </button>
                <span class="tp-count ml-2">{{ joinRows(f.text[lang][t]).length }}자</span>
                <p v-if="errFor(lang, t)" class="tp-err">{{ errFor(lang, t) }}</p>
              </div>
            </div>
            <p class="tp-note">
              줄마다 '항목 : 값'으로 넣으면 표로 보이고, 항목을 비우면 한 줄 안내 글로 보입니다 (이때 값에는 : 를 넣을 수 없음). 값이 있으면 테마2 주문 팝업에
              '원산지·영양정보' 버튼이 생기고, 옵션 없이 바로 담기던 메뉴도 주문 팝업이 먼저 뜹니다.
            </p>
          </div>

          <!-- 추천상품 -->
          <div v-show="tab === 'rcmd'" class="tp-form">
            <div class="tp-form__row">
              <label class="tp-form__label">추천 상품 사용</label>
              <div class="tp-form__field">
                <label class="tp-check mr-4"><input type="radio" v-model="f.rcmdUse" :value="true" />사용함</label>
                <label class="tp-check"><input type="radio" v-model="f.rcmdUse" :value="false" />사용안함</label>
                <p class="tp-note">
                  이 메뉴 주문 팝업의 옵션 아래에 '추천' 묶음으로 나옵니다 (테마2). 손님이 추천 메뉴와 수량(한 메뉴 99개까지)을 고르면 그 수량만큼
                  별도 메뉴로 원래 가격에 담깁니다. 옵션이 있는 추천 메뉴는 그 아래에 옵션그룹이 나와 옵션을 골라 담고, 금액에 옵션이 포함됩니다
                  (필수 옵션을 덜 고르면 담기지 않음). '1개만 주문 가능', '한 번에 최대 수량' 같은 주문 조건은 그대로 적용됩니다.
                </p>
              </div>
            </div>
            <div v-if="f.rcmdUse" class="tp-form__row">
              <label class="tp-form__label">추천 그룹</label>
              <div class="tp-form__field">
                <div class="tp-line">
                  <select v-model="addGroupCd" class="tp-input w-[20rem]">
                    <option value="">추천 그룹 선택</option>
                    <option v-for="g in groups" :key="g.code" :value="g.code" :disabled="f.links.includes(g.code)">
                      {{ g.ko }} (메뉴 {{ g.menus.length }}개)
                    </option>
                  </select>
                  <button type="button" class="tp-btn" @click="addLink">추가</button>
                  <span class="flex-1"></span>
                  <button type="button" class="tp-btn" @click="openGroupPopup">추천 그룹 만들기·수정</button>
                </div>
                <table class="tp-table tp-subtable">
                  <thead>
                    <tr>
                      <th class="w-12">순서</th>
                      <th class="w-40">추천 그룹</th>
                      <th>들어 있는 메뉴</th>
                      <th class="w-28"></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="f.links.length === 0">
                      <td colspan="4" class="tp-empty !py-4">붙인 추천 그룹이 없습니다.</td>
                    </tr>
                    <tr v-for="(gc, i) in f.links" :key="gc">
                      <td>{{ i + 1 }}</td>
                      <td class="text-left">
                        <span class="tp-ellipsis" :title="groupMap.get(gc)?.ko ?? ''">{{ groupMap.get(gc)?.ko ?? gc + " (없는 그룹)" }}</span>
                      </td>
                      <td class="text-left">
                        <template v-if="groupMap.get(gc)">
                          <span
                            v-for="mc in groupMap.get(gc).menus"
                            :key="mc"
                            class="tp-member"
                            :class="{ 'is-hidden': linkMemberHidden(i, mc) }"
                            :title="linkMemberHidden(i, mc) ? '태블릿에서 보이지 않습니다: ' + linkMemberHidden(i, mc) : ''">
                            {{ menuNameOf(mc) }}<small v-if="linkMemberHidden(i, mc)" class="tp-member__why">({{ linkMemberHidden(i, mc) }})</small>
                          </span>
                          <span v-if="linkGroupGone(i)" class="tp-warn-text">이 그룹은 보이는 메뉴가 없어 태블릿에 나오지 않습니다.</span>
                        </template>
                      </td>
                      <td>
                        <button type="button" class="tp-btn tp-btn--sm" :disabled="i === 0" @click="moveLink(i, -1)">▲</button>
                        <button type="button" class="tp-btn tp-btn--sm ml-1" :disabled="i === f.links.length - 1" @click="moveLink(i, 1)">▼</button>
                        <button type="button" class="tp-btn tp-btn--sm ml-1" @click="f.links.splice(i, 1)">빼기</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <p class="tp-note">
                  줄이 그어진 메뉴는 태블릿에서 보이지 않습니다 (이 메뉴 자신, 태블릿 메뉴판에 배치 안 된 메뉴, 필요 주문금액·상위 메뉴·이벤트·안내 팝업이
                  있는 메뉴, 앞 그룹에 이미 있는 메뉴). 같은 메뉴는 앞 그룹에만 보이고, 보이는 메뉴가 하나도 없는 그룹은 통째로 나오지 않습니다.
                </p>
              </div>
            </div>
            <p v-if="!f.rcmdUse" class="tp-note">
              <button type="button" class="tp-btn tp-btn--sm mr-1" @click="openGroupPopup">추천 그룹 만들기·수정</button>
              그룹을 먼저 만들어 두고 '사용함'에서 붙여도 됩니다.
            </p>
          </div>

          <!-- 옵션 (매장별 옵션메뉴 설정과 같은 값) -->
          <div v-show="tab === 'option'" class="tp-form">
            <p v-if="!isCommonMenu" class="tp-note">브랜드 공통 메뉴를 쓰지 않는 매장은 옵션 관리 화면에서 옵션을 고칩니다.</p>
            <p v-else-if="!optReady" class="tp-note">{{ optMsg || "옵션 정보를 불러오지 못했습니다. 다시 조회하세요." }}</p>
            <div v-else-if="!optChainCd">
              <p class="tp-note mb-2">이 메뉴에는 선택연결이 없습니다. 선택연결을 지정하면 옵션그룹을 넣을 수 있습니다.</p>
              <div class="tp-line mb-1">
                <select v-model="optChainPick" class="tp-input" style="max-width: 22rem" :disabled="nameReadOnly">
                  <option value="-1">새 선택연결 만들기 (이 메뉴만 쓰는 새 번호)</option>
                  <option v-if="optChainCd" value="0">선택연결 없음 (옵션 없는 메뉴로)</option>
                  <option v-for="c in optChainOptions" :key="c.code" :value="String(c.code)" :disabled="c.code === optChainCd">
                    {{ c.code }} {{ c.name }} ({{ c.src }}, 메뉴 {{ c.count }}개)
                  </option>
                </select>
                <button type="button" class="tp-btn" :disabled="nameReadOnly" @click="optSetChain">{{ optChainCd ? "바꾸기" : "지정" }}</button>
                <button v-if="optChainCd" type="button" class="tp-btn" @click="optChainEdit = false">닫기</button>
              </div>
              <p class="tp-note">
                <template v-if="nameReadOnly">선택연결은 본사 계정에서 지정할 수 있습니다.</template>
                <template v-else>
                  위 [저장]과 따로 바로 저장됩니다. 메뉴 코드 등록의 [옵션그룹선택]과 같은 값이고, 브랜드 공통 메뉴라 모든 매장에 함께 적용됩니다. 이미 있는
                  선택연결을 고르면 그 선택연결을 쓰는 다른 메뉴와 옵션 구성을 함께 씁니다.
                </template>
              </p>
            </div>
            <template v-else>
              <div class="tp-line mb-2">
                <span class="font-semibold">선택연결 {{ optChainCd }}</span>
                <span class="tp-opt-badge" :class="'is-' + (optChainSrc || 'X')">
                  {{ optChainSrc === "S" ? "이 매장에서 고침" : optChainSrc === "C" ? "공통 그대로" : "구성 없음" }}
                </span>
                <button type="button" class="tp-btn tp-btn--sm" @click="optOpenChainEdit">선택연결 바꾸기</button>
                <span class="flex-1"></span>
                <button type="button" class="tp-btn" :disabled="optDraft.length >= OPT_MAX_GROUPS" @click="optAddNew">+ 새 옵션그룹</button>
                <button type="button" class="tp-btn" :disabled="!optCanReset" @click="optReset">공통으로 되돌리기</button>
              </div>
              <div v-if="optChainEdit" class="tp-opt mb-2">
                <div class="tp-line mb-1">
                  <select v-model="optChainPick" class="tp-input" style="max-width: 22rem" :disabled="nameReadOnly">
                    <option value="-1">새 선택연결 만들기 (이 메뉴만 쓰는 새 번호)</option>
                    <option v-if="optChainCd" value="0">선택연결 없음 (옵션 없는 메뉴로)</option>
                    <option v-for="c in optChainOptions" :key="c.code" :value="String(c.code)" :disabled="c.code === optChainCd">
                      {{ c.code }} {{ c.name }} ({{ c.src }}, 메뉴 {{ c.count }}개)
                    </option>
                  </select>
                  <button type="button" class="tp-btn" :disabled="nameReadOnly" @click="optSetChain">{{ optChainCd ? "바꾸기" : "지정" }}</button>
                  <button v-if="optChainCd" type="button" class="tp-btn" @click="optChainEdit = false">닫기</button>
                </div>
                <p class="tp-note">
                  <template v-if="nameReadOnly">선택연결은 본사 계정에서 지정할 수 있습니다.</template>
                  <template v-else>
                    위 [저장]과 따로 바로 저장됩니다. 메뉴 코드 등록의 [옵션그룹선택]과 같은 값이고, 브랜드 공통 메뉴라 모든 매장에 함께 적용됩니다. 이미 있는
                    선택연결을 고르면 그 선택연결을 쓰는 다른 메뉴와 옵션 구성을 함께 씁니다.
                  </template>
                </p>
              </div>
              <p v-if="optSameMenus.length > 1" class="tp-warn-text mb-2">
                같은 선택연결을 쓰는 메뉴 {{ optSameMenus.length }}개에 함께 적용됩니다:
                {{ optSameMenus.slice(0, 8).map((m) => m.strName).join(", ") }}{{ optSameMenus.length > 8 ? " 외" : "" }}
              </p>
              <div class="tp-line mb-2">
                <select v-model="optAddGroupCd" class="tp-input w-[24rem]">
                  <option value="">이미 있는 옵션그룹 선택</option>
                  <option v-for="g in optGroupCandidates" :key="g.lngCode" :value="g.lngCode">
                    {{ g.lngCode }} {{ g.strName }} ({{ g.strSrc === "S" ? "매장" : "공통" }}, 메뉴 {{ g.menus.length }}개)
                  </option>
                </select>
                <button type="button" class="tp-btn" @click="optAddExisting">추가</button>
              </div>
              <p v-if="optDraft.length === 0" class="tp-empty !py-4">옵션그룹이 없습니다. 이 매장에서는 이 메뉴에 옵션이 나오지 않습니다.</p>

              <div v-for="(n, gi) in optDraft" :key="n.uid" class="tp-opt">
                <div class="tp-line">
                  <span class="w-6 text-center text-gray-500">{{ gi + 1 }}</span>
                  <span class="tp-opt-badge" :class="'is-' + n.src">
                    {{ n.src === "N" ? "새 그룹" : n.src === "S" ? "매장 전용 " + n.code : n.missing ? "없는 그룹 " + n.code : "공통 " + n.code }}
                  </span>
                  <span v-if="optNodeChanged(n) && n.src === 'C'" class="tp-warn-text">저장하면 이 매장 전용으로 복사됩니다 (번역도 함께 복사)</span>
                  <span class="flex-1"></span>
                  <button type="button" class="tp-btn tp-btn--sm" :disabled="gi === 0" @click="optMove(optDraft, gi, -1)">▲</button>
                  <button type="button" class="tp-btn tp-btn--sm" :disabled="gi === optDraft.length - 1" @click="optMove(optDraft, gi, 1)">▼</button>
                  <button type="button" class="tp-btn tp-btn--sm" @click="optDraft.splice(gi, 1)">그룹 빼기</button>
                </div>
                <template v-if="!n.missing">
                  <div class="tp-line mt-1">
                    <span class="tp-opt__lbl">옵션그룹명</span>
                    <input v-model="n.name" type="text" maxlength="50" class="tp-input flex-1" :class="{ 'is-error': !String(n.name || '').trim() }" />
                    <label class="tp-check ml-2"><input type="radio" v-model="n.mustSel" :value="1" />필수</label>
                    <label class="tp-check"><input type="radio" v-model="n.mustSel" :value="0" />선택</label>
                    <span class="ml-2">선택 개수</span>
                    <input
                      v-model="n.multiple"
                      type="text"
                      inputmode="numeric"
                      maxlength="2"
                      class="tp-input w-14 text-right"
                      :class="{ 'is-error': optMultipleBad(n) }"
                      @input="n.multiple = String(n.multiple).replace(/[^0-9]/g, '')" />
                  </div>
                  <p v-if="optMultipleBad(n)" class="tp-warn-text">
                    필수 그룹의 선택 개수는 1 이상이어야 합니다. 0 이면 태블릿에서 고를 수 없어 이 메뉴를 주문하지 못합니다.
                  </p>
                  <div class="tp-line mt-1" style="align-items: flex-start">
                    <span class="tp-opt__lbl">그룹명 번역</span>
                    <div class="flex-1 min-w-0">
                      <div v-for="l in NAME_LANGS" :key="l.id" class="tp-name-row">
                        <span class="tp-name-row__lang">{{ l.label }}</span>
                        <input v-model="n.tr[l.id]" type="text" maxlength="50" class="tp-input flex-1" :disabled="n.src === 'C' && !optNodeChanged(n)" />
                      </div>
                    </div>
                  </div>
                  <p v-if="n.src === 'C' && !optNodeChanged(n)" class="tp-note">공통 옵션그룹의 번역은 옵션 관리 화면의 [번역]에서 고칩니다.</p>
                  <p v-if="n.src === 'S' && optOtherUse(n.code)" class="tp-warn-text">
                    이 매장 전용 그룹은 다른 선택연결 {{ optOtherUse(n.code) }}곳에서도 쓰여, 고치면 함께 바뀝니다.
                  </p>
                  <div class="tp-line mt-1">
                    <span class="tp-opt__lbl">옵션 메뉴</span>
                    <input v-model="n.find" type="text" class="tp-input w-32" placeholder="코드·이름 검색" />
                    <select v-model="n.add" class="tp-input flex-1">
                      <option value="">메뉴 선택 ({{ optMenuCandidates(n).length }}개)</option>
                      <option v-for="m in optMenuCandidates(n).slice(0, 300)" :key="m.lngCode" :value="m.lngCode" :disabled="n.menus.includes(m.lngCode)">
                        {{ m.lngCode }} {{ m.strName }} ({{ formatPrice(m.lngPrice) }}원)
                      </option>
                    </select>
                    <button type="button" class="tp-btn" @click="optAddMenu(n)">추가</button>
                  </div>
                  <div v-for="(mc, i) in n.menus" :key="mc" class="tp-line tp-memberrow">
                    <span class="w-6 text-center text-gray-500">{{ i + 1 }}</span>
                    <span class="flex-1 min-w-0 truncate">{{ mc }} {{ optMenuName(mc) }}</span>
                    <span v-if="optMenuOff(mc)" class="tp-warn-text">{{ optMenuOff(mc) }}</span>
                    <span class="text-gray-500">{{ formatPrice(optMenuMap.get(mc)?.lngPrice ?? 0) }}원</span>
                    <button type="button" class="tp-btn tp-btn--sm" :disabled="i === 0" @click="optMove(n.menus, i, -1)">▲</button>
                    <button type="button" class="tp-btn tp-btn--sm" :disabled="i === n.menus.length - 1" @click="optMove(n.menus, i, 1)">▼</button>
                    <button type="button" class="tp-btn tp-btn--sm" @click="n.menus.splice(i, 1)">빼기</button>
                  </div>
                  <p v-if="n.menus.length === 0" class="tp-note">옵션 메뉴가 없습니다.</p>
                </template>
              </div>
              <p class="tp-note">
                옵션그룹 20개, 그룹마다 옵션 메뉴 21개까지 넣을 수 있습니다. 미사용 메뉴는 고를 수 없습니다. 위 [저장]을 눌러야 저장되고, POS 에서 마스터를
                다시 받으면 태블릿에 반영됩니다. 매장별 옵션메뉴 설정 화면과 같은 값이며, 태블릿 메뉴판에만 배치한 메뉴도 여기서 고칠 수 있습니다.
              </p>
            </template>
          </div>

          <!-- 팝업정보 -->
          <div v-show="tab === 'popup'" class="tp-form">
            <div class="tp-form__row">
              <label class="tp-form__label">안내 팝업 사용</label>
              <div class="tp-form__field">
                <label class="tp-check mr-4"><input type="radio" v-model="f.popupUse" :value="true" />사용함</label>
                <label class="tp-check"><input type="radio" v-model="f.popupUse" :value="false" />사용안함</label>
                <p class="tp-note">사용하면 손님이 이 메뉴를 누를 때마다 안내 창이 뜹니다 (두 테마 공통).</p>
              </div>
            </div>
            <template v-if="f.popupUse">
              <div v-for="l in TP_LANGS" :key="l.id" class="tp-form__row">
                <label class="tp-form__label">안내 팝업 ({{ LANG_SHORT[l.id] }})</label>
                <div class="tp-form__field">
                  <textarea v-model="f.text[l.id][10]" rows="3" class="tp-input w-full" :class="{ 'is-error': errFor(l.id, 10) }"></textarea>
                  <div class="tp-count">{{ f.text[l.id][10].length }}자</div>
                  <p v-if="errFor(l.id, 10)" class="tp-err">{{ errFor(l.id, 10) }}</p>
                </div>
              </div>
            </template>
          </div>
        </template>
      </div>
    </div>

    <!-- ===================== 로고·대기화면 ===================== -->
    <div v-show="section === 'idle'">
      <IdlePanel ref="idleRef" :group-cd="groupCd" :store-cd="storeCd" />
    </div>

    <!-- ===================== 추천 그룹 만들기·수정 팝업 ===================== -->
    <div v-if="groupPopup" class="tp-modal" @click.self="closeGroupPopup">
      <div class="tp-modal__box">
        <div class="tp-modal__head">
          <span class="font-bold">추천 그룹 만들기·수정</span>
          <button type="button" class="tp-btn tp-btn--sm" @click="closeGroupPopup">닫기</button>
        </div>
        <div class="tp-modal__body">
          <!-- 그룹 목록 -->
          <div class="tp-modal__list">
            <div class="tp-line mb-1">
              <span class="font-semibold">추천 그룹</span>
              <span class="flex-1"></span>
              <button type="button" class="tp-btn tp-btn--sm" @click="newGroup">+ 새 그룹</button>
            </div>
            <table class="tp-table">
              <thead>
                <tr>
                  <th>제목</th>
                  <th class="w-14">메뉴</th>
                  <th class="w-16" title="이 매장에서 이 그룹을 붙인 메뉴 수">붙인 메뉴</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="groups.length === 0">
                  <td colspan="3" class="tp-empty">추천 그룹이 없습니다.</td>
                </tr>
                <tr
                  v-for="g in groups"
                  :key="g.code"
                  class="cursor-pointer"
                  :class="{ 'is-selected': gform.code === g.code }"
                  @click="pickGroup(g)">
                  <td class="text-left"><span class="tp-ellipsis" :title="g.ko">{{ g.ko }}</span></td>
                  <td>{{ g.menus.length }}</td>
                  <td>{{ linkCount(g.code) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <!-- 그룹 입력 -->
          <div class="tp-modal__edit">
            <div class="font-semibold mb-2">{{ gform.code ? "그룹 수정" : "새 그룹" }}</div>
            <div v-for="l in TP_LANGS" :key="l.id" class="tp-form__row">
              <label class="tp-form__label">제목 ({{ LANG_SHORT[l.id] }}){{ l.id === 0 ? " *" : "" }}</label>
              <div class="tp-form__field">
                <input v-model="gform[l.key]" type="text" class="tp-input w-full" :placeholder="l.id === 0 ? '예) 함께 드시면 좋아요' : ''" />
              </div>
            </div>
            <div class="tp-form__row">
              <label class="tp-form__label">추천 메뉴 *</label>
              <div class="tp-form__field">
                <div class="tp-line">
                  <select v-model="addMenuCd" class="tp-input flex-1">
                    <option value="">메뉴 선택</option>
                    <option v-for="m in menus" :key="m.menuCd" :value="m.menuCd" :disabled="gform.menus.includes(m.menuCd)">
                      {{ m.menuCd }} {{ m.menuNm }}{{ popupHidden(m.menuCd) ? ` (숨겨짐: ${popupHidden(m.menuCd)})` : "" }}
                    </option>
                  </select>
                  <button type="button" class="tp-btn" @click="addMenu">추가</button>
                </div>
                <div v-for="(mc, i) in gform.menus" :key="mc" class="tp-line tp-memberrow">
                  <span class="w-6 text-center text-gray-500">{{ i + 1 }}</span>
                  <span class="flex-1 min-w-0 truncate" :title="menuLabel(mc)">{{ menuLabel(mc) }}</span>
                  <span v-if="popupHidden(mc)" class="tp-warn-text" :title="popupHidden(mc)">숨겨짐: {{ popupHidden(mc) }}</span>
                  <button type="button" class="tp-btn tp-btn--sm" :disabled="i === 0" @click="moveMember(i, -1)">▲</button>
                  <button type="button" class="tp-btn tp-btn--sm" :disabled="i === gform.menus.length - 1" @click="moveMember(i, 1)">▼</button>
                  <button type="button" class="tp-btn tp-btn--sm" @click="gform.menus.splice(i, 1)">빼기</button>
                </div>
                <p class="tp-note">
                  앞에서부터 화면에 나오는 순서입니다. 21개까지 넣을 수 있고, 같은 메뉴는 한 번만 넣을 수 있습니다. 숨겨짐 표시가 있는 메뉴는 넣어도 태블릿에
                  보이지 않습니다.
                </p>
              </div>
            </div>
            <p v-if="gform.code && linkCount(gform.code) > 0" class="tp-warn-text">
              이 그룹을 붙인 메뉴 {{ linkCount(gform.code) }}개에 똑같이 바뀝니다.
            </p>
            <div class="flex justify-end gap-2 mt-3">
              <button v-if="gform.code" type="button" class="tp-btn" @click="deleteGroup">삭제</button>
              <button type="button" class="tp-btn tp-btn--primary" @click="saveGroup">그룹 저장</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useStore } from "vuex";
import Swal from "sweetalert2";

import PageName from "@/components/pageName.vue";
import PickStore from "@/components/pickStore.vue";
import { insertPageLog } from "@/customFunc/customFunc";
import {
  tpDeleteGroup,
  tpGetDisplay,
  tpGetGroups,
  tpGetOrder,
  tpGetText,
  tpSaveDisplay,
  tpSaveGroup,
  tpSaveLinks,
  tpSaveOrder,
  tpSaveText,
  getMultiLingual2,
  saveMultiLang,
  tpSaveMenuImageName,
  tpSaveMenuChain,
  uploadFile,
  getStoreOptionData,
  saveStoreOption,
  resetStoreOption,
} from "@/api/master";
import { TP_LANGS, checkTpText, filterTpMenus, formatPrice, isRealStore, isTpNumber, loadTpMenus, textStoreOf } from "./MST37_tpCommon";
import IdlePanel from "./MST37_tpIdlePanel.vue";

// 다국어 글(상세 설명·요약·원산지·영양정보·안내 팝업) 하나 최대 길이
// (mstMultilingual.strManageName NVARCHAR(MAX), 저장 ASMX MST37_077INS.saveText 와 같은 값)
const TEXT_MAX = 10000;

const TABS = [
  { key: "basic", label: "상품 기본정보" },
  { key: "detail", label: "상품 상세정보" },
  { key: "notice", label: "상품 고시정보" },
  { key: "option", label: "옵션" },
  { key: "rcmd", label: "추천상품" },
  { key: "popup", label: "팝업정보" },
];
const LANG_SHORT = { 0: "국", 1: "영", 2: "중", 4: "일" };
const TEXT_TYPES = [
  { type: 9, label: "상품 요약" },
  { type: 6, label: "상세 설명" },
  { type: 10, label: "안내 팝업" },
  { type: 13, label: "원산지" },
  { type: 11, label: "영양정보" },
];
const SPICY = [0, 1, 2, 3, 4, 5];

const store = useStore();
const userData = store.state.userData;
const warn = (text) => Swal.fire({ title: "경고", text, icon: "warning", confirmButtonText: "확인" });
const fail = (title, e) => Swal.fire({ title, text: e?.message || String(e), icon: "error", confirmButtonText: "확인" });
const ask = async (title, text, confirmButtonText = "버리기") =>
  (await Swal.fire({ title, text, icon: "warning", showCancelButton: true, confirmButtonText, cancelButtonText: "취소" })).isConfirmed;

onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
});

/* ---------- 화면 탭 ---------- */
const section = ref("menu");
const idleRef = ref(null);
const openSection = (key) => {
  section.value = key;
  // 로고·대기화면은 처음 열 때 자동 조회
  if (key === "idle" && isRealStore(storeCd.value) && idleRef.value && !idleRef.value.searched) idleRef.value.searchButton({ force: true });
};

/* ---------- 매장 (한 번만 고름) ---------- */
const groupCd = ref(userData.lngStoreGroup);
const storeCd = ref("-1");
const loadedStore = ref(null);
const searched = ref(false);

const onStore = async (e) => {
  const next = String(e);
  if (next === String(storeCd.value)) return;
  storeCd.value = next;
  // 기존 화면과 같이 : 취소하면 메뉴 화면은 이전 매장 그대로 두고, 저장도 이전 매장(loadedStore)으로 함
  if (cur.value && dirty.value && !(await ask("저장하지 않은 변경이 있습니다.", `${cur.value.menuNm}의 입력 내용을 버릴까요? 취소하면 이전 매장의 메뉴를 계속 고칩니다.`)))
    return;
  cur.value = null;
  menus.value = [];
  searched.value = false;
  loadedStore.value = null;
};

/* ---------- 조회 ---------- */
const menus = ref([]);
const mainGroups = ref([]);
const subGroups = ref([]);
const tags = ref([]);
const dispMap = ref(new Map());
const minMap = ref(new Map());
const condMap = ref(new Map());
const textMap = ref(new Map());
const linkMap = ref(new Map());
const groups = ref([]); // [{ code, ko, en, zh, ja, menus[] }]
const hidden = ref(new Map());
const placedSet = ref(null);
const placedMenus = ref([]);

const menuMap = computed(() => new Map(menus.value.map((m) => [m.menuCd, m])));
const groupMap = computed(() => new Map(groups.value.map((g) => [g.code, g])));
const tagCodes = computed(() => new Set(tags.value.map((t) => t.code)));
const menuNameOf = (mc) => menuMap.value.get(String(mc))?.menuNm ?? String(mc);
const menuLabel = (mc) => {
  const m = menuMap.value.get(String(mc));
  return m ? `${m.menuCd} ${m.menuNm}` : `${mc} (메뉴 목록에 없음)`;
};
const menuLabelOf = (cd) => {
  const m = menuMap.value.get(cd) || placedMenus.value.find((p) => p.menuCd === cd);
  return m ? `${m.menuCd} ${m.menuNm}` : cd;
};
const tkey = (type, menu, l) => `${type}_${menu}_${l}`;
const parseTags = (s) =>
  String(s || "")
    .split("-")
    .map((x) => Number(x))
    .filter((x) => x > 0);

const parseGroups = (res) => {
  const names = new Map();
  (res.data.groupName || []).forEach((n) => {
    const l = TP_LANGS.find((x) => x.id === Number(n.lngLanguageID));
    if (!l) return;
    if (!names.has(String(n.lngCode))) names.set(String(n.lngCode), {});
    names.get(String(n.lngCode))[l.key] = n.strManageName ?? "";
  });
  groups.value = (res.data.group || []).map((g) => {
    const n = names.get(String(g.lngCode)) || {};
    const ms = [];
    for (let i = 1; i <= 21; i++) {
      const v = Number(g["m" + i]) || 0;
      if (v > 0) ms.push(String(v));
    }
    return { code: String(g.lngCode), ko: g.strName ?? "", en: n.en ?? "", zh: n.zh ?? "", ja: n.ja ?? "", menus: ms };
  });
  const h = new Map();
  (res.data.hidden || []).forEach((x) => {
    const k = String(x.lngMenuCode);
    h.set(k, h.has(k) ? h.get(k) + ", " + x.strReason : x.strReason);
  });
  hidden.value = h;
};
const parseLinks = (res) =>
  new Map(
    (res.data.link || []).map((l) => {
      const list = [];
      for (let i = 1; i <= 20; i++) {
        const v = String(l["v" + String(i).padStart(2, "0")] ?? "").trim();
        if (/^\d+$/.test(v) && Number(v) > 0) list.push(String(Number(v)));
      }
      return [String(l.lngMenuCode), list];
    })
  );

const searchButton = async () => {
  if (!isRealStore(storeCd.value)) return warn("매장을 선택하세요.");
  if (section.value === "idle") return idleRef.value?.searchButton();
  if (cur.value && dirty.value && !(await ask("저장하지 않은 변경이 있습니다.", `${cur.value.menuNm}의 입력 내용을 버리고 다시 조회할까요?`, "다시 조회")))
    return;
  try {
    store.state.loading = true;
    const ts = textStoreOf(userData, storeCd.value);
    const [menu, rDisp, rOrder, rText, rGroup] = await Promise.all([
      loadTpMenus(groupCd.value, storeCd.value),
      tpGetDisplay(groupCd.value, storeCd.value, ts),
      tpGetOrder(storeCd.value),
      tpGetText(groupCd.value, ts),
      tpGetGroups(groupCd.value, ts, storeCd.value),
    ]);
    for (const [r, nm] of [
      [rDisp, "메뉴 표시"],
      [rOrder, "주문 조건"],
      [rText, "설명·원산지"],
      [rGroup, "추천 그룹"],
    ]) {
      if (r.data.RESULT_CD !== "00") throw new Error(`${nm} 조회 실패: ${r.data.RESULT_NM || ""}`);
    }
    menus.value = menu.menus;
    mainGroups.value = menu.mainGroups;
    subGroups.value = menu.subGroups;

    tags.value = (rDisp.data.tag || []).map((t) => ({ code: Number(t.lngTagCode), name: t.strName }));
    dispMap.value = new Map(
      (rDisp.data.menu || []).map((a) => [
        String(a.lngMenuCode),
        {
          spicy: Math.min(5, Math.max(0, parseInt(a.strSpicy, 10) || 0)),
          tags: parseTags(a.strTags),
          adult: String(a.strAdult) === "1",
          listPrice: String(a.strListPrice ?? ""),
        },
      ])
    );
    const placed = Array.isArray(rOrder.data.placed) ? rOrder.data.placed : null;
    placedMenus.value = (placed || []).map((a) => ({ menuCd: String(a.lngMenuCode), menuNm: String(a.strMenuName ?? "") }));
    placedSet.value = placed ? new Set(placedMenus.value.map((m) => m.menuCd)) : null;
    minMap.value = new Map((rOrder.data.minQty || []).map((a) => [String(a.lngMenuCode), String(a.strMinQty ?? "")]));
    condMap.value = new Map((rOrder.data.cond || []).map((a) => [String(a.lngMenuCode), a]));
    const tm = new Map();
    (rText.data.text || []).forEach((t) => tm.set(tkey(t.lngType, t.lngMenuCode, t.lngLanguageID), String(t.strText ?? "")));
    textMap.value = tm;
    parseGroups(rGroup);
    linkMap.value = parseLinks(rGroup);

    loadedStore.value = storeCd.value;
    searched.value = true;
    await loadOptions();
    const again = cur.value && menus.value.find((m) => m.menuCd === cur.value.menuCd);
    cur.value = null;
    if (again) openMenu(again);
  } catch (e) {
    fail("조회 실패", e);
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 목록 필터 ---------- */
const filterMain = ref("");
const filterSub = ref("");
const filterText = ref("");
const filterSet = ref("");
const subGroupsOfMain = computed(() =>
  filterMain.value === "" ? subGroups.value : subGroups.value.filter((g) => String(g.sublngMajor) === filterMain.value)
);
const savedDisp = (mc) => dispMap.value.get(mc) || { spicy: 0, tags: [], adult: false, listPrice: "" };
const hasDisp = (mc) => {
  const d = savedDisp(mc);
  return d.spicy > 0 || d.tags.length > 0 || d.adult || String(d.listPrice).trim() !== "";
};
const hasText = (mc, type) => TP_LANGS.some((l) => (textMap.value.get(tkey(type, mc, l.id)) || "") !== "");
const hasOrder = (mc) => {
  if (Number(minMap.value.get(mc) || 0) > 0) return true;
  const c = condMap.value.get(mc);
  if (!c) return false;
  return ["strV01", "strV02", "strV03", "strV06", "strV07", "strV08", "strV09"].some((k) => {
    const v = String(c[k] ?? "").trim();
    return v !== "" && v !== "0";
  });
};
const hasAny = (mc) =>
  hasDisp(mc) || hasOrder(mc) || TEXT_TYPES.some((t) => hasText(mc, t.type)) || (linkMap.value.get(mc) || []).length > 0;
const viewMenus = computed(() =>
  filterTpMenus(menus.value, { main: filterMain.value, sub: filterSub.value, text: filterText.value }).filter((m) => {
    if (filterSet.value === "any") return hasAny(m.menuCd);
    if (filterSet.value === "none") return !hasAny(m.menuCd);
    return true;
  })
);

/* ---------- 메뉴 입력 ---------- */
const cur = ref(null);
const tab = ref("basic");
const lang = ref(0);
const addGroupCd = ref("");
const blankLang = () => ({ 6: "", 9: "", 10: "", 11: [], 13: [] });
const f = reactive({
  nameTr: { 1: "", 2: "", 4: "" },
  spicy: 0,
  tags: [],
  adult: false,
  listPrice: "",
  minQty: "",
  maxQty: "",
  serving: "",
  needUse: false,
  needAmt: "",
  amtScope: "",
  excludeAmt: false,
  onlyOne: false,
  event: false,
  otherCodes: [],
  perUse: false,
  perPerson: "",
  parentUse: false,
  parent: "",
  text: { 0: blankLang(), 1: blankLang(), 2: blankLang(), 4: blankLang() },
  popupUse: false,
  rcmdUse: false,
  links: [],
});
const orig = reactive({ disp: "", order: "", text: "", link: "", name: "" });

const splitRows = (s) =>
  String(s || "")
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const i = line.indexOf(":");
      return i < 0 ? { k: "", v: line.trim() } : { k: line.slice(0, i).trim(), v: line.slice(i + 1).trim() };
    });
const joinRows = (rows) =>
  rows
    .filter((r) => String(r.k).trim() !== "" || String(r.v).trim() !== "")
    .map((r) => (String(r.k).trim() ? `${String(r.k).trim()}: ${String(r.v).trim()}` : String(r.v).trim()))
    .join("\n");
const numVal = (s) => (isTpNumber(s) ? Number(String(s ?? "").trim() || 0) : 0);
const clean = (s) => (numVal(s) > 0 ? String(numVal(s)) : "");

/* 저장할 값 (기존 화면과 같은 모양) */
const dispRow = () => [cur.value.menuCd, f.spicy || "", f.tags.join("-"), f.adult ? "1" : "", String(f.listPrice).trim()];
const purchaseCodes = () => {
  const set = [...f.otherCodes];
  if (f.onlyOne) set.push("2");
  if (f.event) set.push("6");
  return [...new Set(set)].sort((a, b) => Number(a) - Number(b)).join("-");
};
const orderRow = () => {
  const need = f.needUse ? clean(f.needAmt) : "";
  return [
    cur.value.menuCd,
    clean(f.minQty),
    clean(f.serving),
    need,
    f.excludeAmt ? "1" : "",
    need && f.amtScope === "1" ? "1" : "",
    purchaseCodes(),
    f.perUse ? clean(f.perPerson) : "",
    clean(f.maxQty),
    f.parentUse ? f.parent : "",
  ];
};
const finalText = (l, type) => {
  if (type === 10 && !f.popupUse) return "";
  if (type === 6) return String(f.text[l][6]).replace(/\r\n?/g, "\n").trim();
  return type === 9 || type === 10 ? String(f.text[l][type]).trim() : joinRows(f.text[l][type]);
};
const textRows = () => {
  const rows = [];
  TP_LANGS.forEach((l) => TEXT_TYPES.forEach((t) => rows.push([t.type, l.id, finalText(l.id, t.type)])));
  return rows;
};
const linkList = () => (f.rcmdUse ? [...f.links] : []);

// 숫자가 아닌 값이 들어가면 '변경'으로 잡혀 저장 때 검사에 걸리게 함
const rawNums = () =>
  ["listPrice", "minQty", "maxQty", "serving", "needAmt", "perPerson"].map((k) => (isTpNumber(f[k]) ? "" : "x" + f[k])).join("");
const keyDisp = () => dispRow().join("|") + rawNums();
const keyOrder = () => orderRow().join("|") + rawNums();
const keyText = () => textRows().map((r) => r[2]).join("\u0001");
const keyLink = () => linkList().join(",");
const keyName = () => NAME_LANGS.map((l) => String(f.nameTr[l.id] ?? "").trim()).join("\u0001");

const changed = computed(() => {
  if (!cur.value) return { disp: false, order: false, text: false, link: false, name: false, option: false };
  return {
    disp: keyDisp() !== orig.disp,
    order: keyOrder() !== orig.order,
    text: keyText() !== orig.text,
    link: keyLink() !== orig.link,
    name: nameReady.value && keyName() !== orig.name,
    option: optReady.value && !!optChainCd.value && optSnap(optDraft.value) !== optOrigin.value,
  };
});
const dirty = computed(() => Object.values(changed.value).some(Boolean));

const fillForm = (m) => {
  const d = savedDisp(m.menuCd);
  f.spicy = d.spicy;
  f.tags = [...d.tags];
  f.adult = d.adult;
  f.listPrice = d.listPrice;

  const c = condMap.value.get(m.menuCd) || {};
  const codes = String(c.strV06 ?? "")
    .split("-")
    .map((x) => x.trim())
    .filter((x) => x !== "");
  f.minQty = minMap.value.get(m.menuCd) ?? "";
  f.serving = String(c.strV01 ?? "");
  f.needAmt = String(c.strV02 ?? "");
  f.needUse = numVal(f.needAmt) > 0;
  f.excludeAmt = String(c.strV03) === "1";
  f.amtScope = String(c.strV04) === "1" ? "1" : "";
  f.onlyOne = codes.includes("2");
  f.event = codes.includes("6");
  f.otherCodes = codes.filter((x) => x !== "2" && x !== "6"); // 예약 코드는 그대로 둠
  f.perPerson = String(c.strV07 ?? "");
  f.perUse = numVal(f.perPerson) > 0;
  f.maxQty = String(c.strV08 ?? "");
  f.parent = String(c.strV09 ?? "").trim();
  f.parentUse = f.parent !== "";

  TP_LANGS.forEach((l) => {
    f.text[l.id][6] = textMap.value.get(tkey(6, m.menuCd, l.id)) || "";
    f.text[l.id][9] = textMap.value.get(tkey(9, m.menuCd, l.id)) || "";
    f.text[l.id][10] = textMap.value.get(tkey(10, m.menuCd, l.id)) || "";
    f.text[l.id][11] = splitRows(textMap.value.get(tkey(11, m.menuCd, l.id)));
    f.text[l.id][13] = splitRows(textMap.value.get(tkey(13, m.menuCd, l.id)));
  });
  f.popupUse = hasText(m.menuCd, 10);
  f.links = [...(linkMap.value.get(m.menuCd) || [])];
  f.rcmdUse = f.links.length > 0;
  addGroupCd.value = "";
};
const markSaved = () => {
  orig.disp = keyDisp();
  orig.order = keyOrder();
  orig.text = keyText();
  orig.link = keyLink();
  orig.name = keyName();
};
const openMenu = (m) => {
  cur.value = m;
  fillForm(m);
  imgBroken.value = false;
  nameReady.value = false;
  f.nameTr = { 1: "", 2: "", 4: "" };
  markSaved();
  optChainEdit.value = false;
  optChainPick.value = "-1";
  optBuild();
  loadNameTr(m.menuCd);
};

/* ---------- 메뉴 이미지 (보기) · 메뉴명 번역 (다국어관리 MST44_066INS 와 같은 값 : mstMultilingual 종류 1) ---------- */
const imgBroken = ref(false);
const imgVer = ref(0); // 같은 파일명으로 바꿔 올린 뒤 새로 읽게 함
const menuImageUrl = computed(() =>
  cur.value?.imageFile ? `https://www.pncapi.kr/MenuImage/Image/${cur.value.imageFile}?v=${imgVer.value}` : ""
);
const imgInput = ref(null);
const IMG_W = 1792;
const IMG_H = 1344;
const IMG_MAX = 2 * 1024 * 1024;
/** 메뉴 코드 등록(AI 등록)과 같은 방식 : 1792×1344 흰 바탕 JPG, 2MB 이하 */
const fitMenuImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = IMG_W;
      canvas.height = IMG_H;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, IMG_W, IMG_H);
      const scale = Math.min(IMG_W / img.width, IMG_H / img.height);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      // 큰 사진은 절반씩 줄여야 뭉개지지 않음
      let src = img;
      let sw = img.width;
      let sh = img.height;
      while (sw / 2 >= w && sh / 2 >= h) {
        const step = document.createElement("canvas");
        step.width = Math.round(sw / 2);
        step.height = Math.round(sh / 2);
        const sctx = step.getContext("2d");
        sctx.imageSmoothingEnabled = true;
        sctx.imageSmoothingQuality = "high";
        sctx.drawImage(src, 0, 0, step.width, step.height);
        src = step;
        sw = step.width;
        sh = step.height;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(src, (IMG_W - w) / 2, (IMG_H - h) / 2, w, h);
      URL.revokeObjectURL(url);
      const encode = (q) =>
        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error("이미지 변환에 실패했습니다."));
            if (blob.size > IMG_MAX && q > 0.3) return encode(q - 0.1);
            resolve(blob);
          },
          "image/jpeg",
          q
        );
      encode(0.9);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("이미지를 읽을 수 없습니다."));
    };
    img.src = url;
  });
/** 서버 파일명 : 메뉴 코드 등록과 같은 규칙 (브랜드 공통 메뉴 · 1989 · 1750 은 그룹코드, 그 외는 매장코드) */
const imageServerName = (mc) => {
  const g = String(groupCd.value);
  const owner = isCommonMenu || g === "1989" || g === "1750" ? g : String(loadedStore.value);
  return owner.padStart(10, "0") + "_" + String(mc).padStart(10, "0") + ".jpg";
};
const onImagePicked = async (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = ""; // 같은 파일을 다시 고를 수 있게
  if (!file || !cur.value) return;
  if (!/\.(png|jpe?g)$/i.test(file.name)) return warn("PNG · JPG 파일만 올릴 수 있습니다.");
  const m = cur.value;
  if (!(await ask("메뉴 이미지", `${m.menuNm}의 이미지를 ${file.name} (으)로 ${m.imageFile ? "바꿀까요" : "등록할까요"}?`, "올리기"))) return;
  try {
    store.state.loading = true;
    const blob = await fitMenuImage(file);
    if (blob.size > IMG_MAX) throw new Error("이미지를 2MB 이하로 줄이지 못했습니다. 더 작은 파일을 골라 주세요.");
    const serverName = imageServerName(m.menuCd);
    // 파일 이름 저장이 먼저 (서버에 반영이 안 돼 있으면 여기서 멈춰 파일도 올리지 않음)
    const res = await tpSaveMenuImageName(groupCd.value, nameStore(), m.menuCd, file.name);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "파일 이름 저장 실패");
    const fd = new FormData();
    fd.append("groupCd", groupCd.value);
    fd.append("file0", new File([blob], serverName, { type: "image/jpeg" }));
    await uploadFile(fd);
    m.imageFile = serverName;
    imgBroken.value = false;
    imgVer.value = Date.now();
    Swal.fire({ title: "이미지를 올렸습니다.", text: "POS 환경수신 후 태블릿에 반영됩니다.", icon: "success", confirmButtonText: "확인" });
  } catch (err) {
    fail("이미지를 올리지 못했습니다.", err);
  } finally {
    store.state.loading = false;
  }
};
const NAME_LANGS = TP_LANGS.filter((l) => l.id !== 0);
const isCommonMenu = String(userData.intCommonMenu ?? userData.lngCommonMenu) === "1";
/** 메뉴명 번역이 저장되는 매장코드 : 메뉴와 같은 자리 (브랜드 공통 메뉴는 0) */
const nameStore = () => (isCommonMenu ? 0 : loadedStore.value);
/** 매장 계정 + 브랜드 공통 메뉴 : 메뉴 코드 등록과 같이 보기만 */
const nameReadOnly = isCommonMenu && String(userData.blnBrandAdmin) !== "True" && String(userData.lngPositionType) !== "1";
const nameReady = ref(false);
const nameSaved = ref({ 1: "", 2: "", 4: "" });
const loadNameTr = async (mc) => {
  try {
    const res = await getMultiLingual2(groupCd.value, nameStore(), mc);
    if (!cur.value || cur.value.menuCd !== mc) return; // 그 사이 다른 메뉴를 열었으면 버림
    const out = { 1: "", 2: "", 4: "" };
    (res.data.List || []).forEach((r) => {
      if (String(r.lngType) === "1" && String(r.lngLanguageID) in out) out[r.lngLanguageID] = String(r.strManageName ?? "");
    });
    nameSaved.value = { ...out };
    f.nameTr = out;
    orig.name = keyName();
    nameReady.value = true;
  } catch (e) {
    // 번역을 못 읽으면 칸을 잠근 채로 둠 (빈 값으로 덮어쓰지 않게)
  }
};
const nameError = computed(() => {
  for (const l of NAME_LANGS) {
    const msg = checkTpText(f.nameTr[l.id], { max: 100 });
    if (msg) return `${l.label}: ${msg}`;
  }
  return "";
});
const saveNameTr = async (mc) => {
  const ZW = "\u200b";
  const up = [];
  const del = [];
  NAME_LANGS.forEach((l) => {
    const v = String(f.nameTr[l.id] ?? "").trim();
    if (v === nameSaved.value[l.id]) return;
    if (v !== "") up.push([l.id, v]);
    else del.push(l.id);
  });
  // 넣을 줄이 없으면(지우기만) 서버가 빈 값으로 한 번 저장을 돌리므로, 남아 있는 번역 하나를 같은 값으로 다시 보냄
  if (up.length === 0) {
    const keep = NAME_LANGS.find((l) => String(f.nameTr[l.id] ?? "").trim() !== "");
    if (keep) up.push([keep.id, String(f.nameTr[keep.id]).trim()]);
  }
  const g = String(groupCd.value);
  const s = String(nameStore());
  const j = (list, fn) => list.map(fn).join(ZW);
  const res = await saveMultiLang(
    j(up, () => g),
    j(up, () => s),
    j(up, () => "1"),
    j(up, () => mc),
    j(up, (r) => r[0]),
    j(up, (r) => r[1]),
    j(del, () => g),
    j(del, () => s),
    j(del, () => "1"),
    j(del, () => mc),
    j(del, (r) => r)
  );
  if (res.data.RESULT_CD !== "00") throw new Error("메뉴명 번역: " + (res.data.RESULT_NM || "저장 실패"));
  const now = {};
  NAME_LANGS.forEach((l) => (now[l.id] = String(f.nameTr[l.id] ?? "").trim()));
  nameSaved.value = now;
  orig.name = keyName();
};
const pickMenu = async (m) => {
  if (cur.value && cur.value.menuCd === m.menuCd) return;
  if (cur.value && dirty.value && !(await ask("저장하지 않은 변경이 있습니다.", `${cur.value.menuNm}의 입력 내용을 버릴까요?`))) return;
  openMenu(m);
};

/* 뱃지 */
const unknownTags = computed(() => f.tags.filter((c) => !tagCodes.value.has(c)));
const toggleTag = (code) => {
  const i = f.tags.indexOf(code);
  if (i >= 0) f.tags.splice(i, 1);
  else f.tags.push(code);
};
/* 고시정보 줄 */
const moveKv = (t, i) => {
  const list = f.text[lang.value][t];
  [list[i - 1], list[i]] = [list[i], list[i - 1]];
};
/* 추천 연결 */
const addLink = async () => {
  if (!addGroupCd.value) return warn("추천 그룹을 선택하세요.");
  if (f.links.includes(addGroupCd.value)) return;
  if (f.links.length >= 20) return warn("추천 그룹은 메뉴당 20개까지 붙일 수 있습니다.");
  // 1-4 같은 메뉴는 앞 그룹에만 보임 : 이미 붙인 그룹과 겹치면 알림
  const g = groupMap.value.get(addGroupCd.value);
  const over = overlapWith(g?.menus || [], f.links);
  if (over.length) {
    const left = (g?.menus || []).filter((mc) => !over.includes(mc) && !memberHidden(mc));
    const ok = await ask(
      "앞 그룹과 겹치는 메뉴가 있습니다",
      `${over.map(menuNameOf).join(", ")} 은(는) 이미 붙인 그룹에 있어 이 그룹에서는 보이지 않습니다.` +
        (left.length ? "" : " 이 그룹은 보이는 메뉴가 없어 태블릿에 나오지 않습니다.") +
        " 그래도 붙일까요?",
      "붙이기"
    );
    if (!ok) return;
  }
  f.links.push(addGroupCd.value);
  addGroupCd.value = "";
};
const moveLink = (i, d) => {
  const j = i + d;
  [f.links[i], f.links[j]] = [f.links[j], f.links[i]];
};
/* 2-7 추천에 넣으면 태블릿이 숨기는 이유 (배치 안 됨 + 프로시저가 준 이유) */
const groupHidden = (mc) => {
  const k = String(mc);
  const why = [];
  if (placedSet.value && !placedSet.value.has(k)) why.push("태블릿 메뉴판에 배치 안 됨");
  if (hidden.value.get(k)) why.push(hidden.value.get(k));
  return why.join(", ");
};
/* 이 메뉴에 붙였을 때 : 위 이유 + 이 메뉴 자신 */
const memberHidden = (mc) => {
  const k = String(mc);
  if (cur.value && k === cur.value.menuCd) return "이 메뉴 자신";
  return groupHidden(k);
};
/* menus 중 앞 그룹들(codes)에 이미 있는 메뉴 */
const overlapWith = (menus, codes) => {
  const before = new Set(codes.flatMap((c) => groupMap.value.get(c)?.menus || []));
  return menus.filter((mc) => before.has(mc));
};
/* 붙인 i 번째 그룹 안의 메뉴 : 숨김 이유 또는 앞 그룹과 겹침 */
const linkMemberHidden = (i, mc) => memberHidden(mc) || (overlapWith([mc], f.links.slice(0, i)).length ? "앞 그룹에 있음" : "");
const linkGroupGone = (i) => {
  const g = groupMap.value.get(f.links[i]);
  return !!g && g.menus.length > 0 && g.menus.every((mc) => linkMemberHidden(i, mc));
};

/* ---------- 검사 (기존 화면과 같은 규칙) ---------- */
const numAttr = (v, extraError = false) => ({
  type: "text",
  inputmode: "numeric",
  placeholder: "-",
  class: ["tp-input", "w-20", "text-right", { "is-error": !isTpNumber(v) || extraError }],
});
const listPriceHidden = computed(() => {
  const s = String(f.listPrice).trim();
  return !!cur.value && s !== "" && isTpNumber(s) && Number(s) > 0 && Number(s) <= cur.value.lngPrice;
});
const maxError = computed(() => numVal(f.maxQty) > 0 && numVal(f.minQty) > 0 && numVal(f.maxQty) < numVal(f.minQty));
const onlyOneError = computed(() => f.onlyOne && numVal(f.minQty) >= 2);
const needAmtError = computed(() => f.needUse && numVal(f.needAmt) <= 0);
const perError = computed(() => f.perUse && numVal(f.perPerson) <= 0);
/** 상위 메뉴 후보 : 배치 정보가 있으면 배치 메뉴만, 메뉴코드 0 과 자기 자신은 뺌 */
const parentOptions = computed(() =>
  (placedSet.value ? placedMenus.value : menus.value).filter((m) => m.menuCd !== "0" && m.menuCd !== cur.value?.menuCd)
);
const parentError = computed(
  () => f.parentUse && (f.parent === "" || f.parent === cur.value?.menuCd || (!!placedSet.value && !placedSet.value.has(f.parent)))
);
const basicError = computed(() => {
  const bad = ["listPrice", "minQty", "maxQty", "serving", "needAmt", "perPerson"].find((k) => !isTpNumber(f[k]));
  if (bad) return "숫자 칸에는 숫자만 입력하세요 (쉼표·단위 없이).";
  if (maxError.value) return "한 번에 최대 수량이 최소 수량보다 작으면 주문할 수 없는 메뉴가 됩니다.";
  if (onlyOneError.value) return "1개만 주문가능인 메뉴는 최소 수량을 2 이상으로 둘 수 없습니다 (주문할 수 없는 메뉴가 됨).";
  if (needAmtError.value) return "필요주문금액을 사용하면 금액을 입력하세요.";
  if (perError.value) return "객수 기준을 쓰면 n 을 입력하세요.";
  if (f.parentUse && f.parent === "") return "상위 메뉴를 선택하세요.";
  if (f.parentUse && f.parent === cur.value?.menuCd) return "상위 메뉴를 자기 자신으로 지정할 수 없습니다.";
  if (parentError.value) return "상위 메뉴가 태블릿 메뉴 배치에 없습니다 (주문할 수 없는 메뉴가 됨).";
  return "";
});
const errFor = (l, type) => {
  if (type === 11 || type === 13) {
    if (f.text[l][type].some((r) => String(r.k).includes(":"))) return "항목에는 : (콜론)을 넣을 수 없습니다. 값에는 넣어도 됩니다.";
    if (f.text[l][type].some((r) => String(r.k).trim() === "" && String(r.v).includes(":")))
      return "항목을 비운 줄의 값에는 : (콜론)을 넣을 수 없습니다 (태블릿이 콜론 앞을 항목으로 나눠 보입니다). 항목 칸에 콜론 앞 글을 넣으세요.";
    if (f.text[l][type].some((r) => /[\r\n]/.test(r.k + r.v))) return "한 칸에 줄바꿈을 넣을 수 없습니다. 줄을 추가하세요.";
    if (f.text[l][type].some((r) => String(r.k).trim() !== "" && String(r.v).trim() === "")) return "항목만 있고 값이 비어 있는 줄이 있습니다. 값을 입력하거나 그 줄을 삭제하세요.";
  }
  return checkTpText(finalText(l, type), { max: TEXT_MAX });
};
const popupEmpty = () => f.popupUse && TP_LANGS.every((l) => finalText(l.id, 10) === "");
const tabError = (key) => {
  if (!cur.value) return false;
  if (key === "basic") return !!basicError.value || !!nameError.value;
  if (key === "detail") return TP_LANGS.some((l) => errFor(l.id, 9) || errFor(l.id, 6));
  if (key === "notice") return TP_LANGS.some((l) => errFor(l.id, 13) || errFor(l.id, 11));
  if (key === "popup") return TP_LANGS.some((l) => errFor(l.id, 10)) || popupEmpty();
  if (key === "rcmd") return f.rcmdUse && f.links.length === 0;
  if (key === "option") return changed.value.option && !!optError();
  return false;
};

/* ---------- 메뉴 저장 ---------- */
const saveMenu = async () => {
  if (!cur.value) return warn("메뉴를 먼저 고르세요.");
  // '사용함'만 고르고 값을 비운 경우는 저장할 값이 바뀌지 않아도 먼저 알려 줌
  const toggleError = [
    [needAmtError.value, "basic", "필요주문금액을 사용하면 금액을 입력하세요."],
    [perError.value, "basic", "객수 기준을 쓰면 n 을 입력하세요."],
    [f.parentUse && f.parent === "", "basic", "상위 메뉴를 선택하세요."],
    [popupEmpty(), "popup", "안내 팝업을 사용하려면 문구를 입력하세요. 쓰지 않으려면 '사용안함'을 고르세요."],
    [f.rcmdUse && f.links.length === 0, "rcmd", "추천 상품을 사용하려면 추천 그룹을 하나 이상 추가하세요. 쓰지 않으려면 '사용안함'을 고르세요."],
  ].find(([bad]) => bad);
  if (toggleError) {
    tab.value = toggleError[1];
    return warn(toggleError[2]);
  }
  if (!dirty.value) return warn("변경된 사항이 없습니다.");
  // 이미 저장돼 있던 값의 문제는 그 부분을 고칠 때만 막음 (기존 화면과 같이 바뀐 것만 검사)
  if ((changed.value.disp || changed.value.order) && basicError.value) {
    tab.value = "basic";
    return warn(basicError.value);
  }
  if (changed.value.name && nameError.value) {
    tab.value = "basic";
    return warn("메뉴명 번역 " + nameError.value);
  }
  if (changed.value.option && optError()) {
    tab.value = "option";
    return warn(optError());
  }
  for (const l of changed.value.text ? TP_LANGS : []) {
    for (const t of TEXT_TYPES) {
      const msg = errFor(l.id, t.type);
      if (msg) {
        tab.value = t.type === 9 || t.type === 6 ? "detail" : t.type === 10 ? "popup" : "notice";
        if (t.type === 11 || t.type === 13) lang.value = l.id;
        return warn(`${t.label} (${LANG_SHORT[l.id]}): ${msg}`);
      }
    }
  }
  const notes = [];
  if (changed.value.disp && listPriceHidden.value) notes.push("정가가 판매가 이하라 태블릿에 정가가 보이지 않습니다.");
  if (changed.value.option) {
    if (optSameMenus.value.length > 1) notes.push(`옵션 구성은 같은 선택연결을 쓰는 메뉴 ${optSameMenus.value.length}개에 함께 적용됩니다.`);
    if (optDraft.value.length === 0) notes.push("옵션그룹이 없어 이 매장에서는 이 메뉴에 옵션이 나오지 않습니다.");
  }
  const noKo = TEXT_TYPES.filter((t) => finalText(0, t.type) === "" && TP_LANGS.some((l) => l.id !== 0 && finalText(l.id, t.type) !== ""));
  if (changed.value.text && noKo.length)
    notes.push(`${noKo.map((t) => t.label).join(", ")}에 한국어가 없습니다. 한국어 손님에게는 영어가 보이고, 영어도 없으면 아무것도 보이지 않습니다.`);
  const r = await Swal.fire({
    title: "저장",
    html: `${cur.value.menuNm}의 설정을 저장하시겠습니까?` + notes.map((n) => `<br><br><span style="color:#b45309">${n}</span>`).join(""),
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "저장",
    cancelButtonText: "취소",
  });
  if (!r.isConfirmed) return;

  const mc = cur.value.menuCd;
  const done = [];
  try {
    store.state.loading = true;
    if (changed.value.disp) {
      const res = await tpSaveDisplay(groupCd.value, loadedStore.value, [dispRow()]);
      if (res.data.RESULT_CD !== "00") throw new Error("기본정보(표시): " + (res.data.RESULT_NM || "저장 실패"));
      const m = new Map(dispMap.value);
      m.set(mc, { spicy: f.spicy, tags: [...f.tags], adult: f.adult, listPrice: String(f.listPrice).trim() });
      dispMap.value = m;
      orig.disp = keyDisp();
      done.push("기본정보(표시)");
    }
    if (changed.value.order) {
      const row = orderRow();
      const res = await tpSaveOrder(groupCd.value, loadedStore.value, [row]);
      if (res.data.RESULT_CD !== "00") throw new Error("기본정보(주문 조건): " + (res.data.RESULT_NM || "저장 실패"));
      const mm = new Map(minMap.value);
      mm.set(mc, row[1]);
      minMap.value = mm;
      const cm = new Map(condMap.value);
      cm.set(mc, { strV01: row[2], strV02: row[3], strV03: row[4], strV04: row[5], strV06: row[6], strV07: row[7], strV08: row[8], strV09: row[9] });
      condMap.value = cm;
      orig.order = keyOrder();
      done.push("기본정보(주문 조건)");
    }
    if (changed.value.text) {
      const rows = textRows();
      const res = await tpSaveText(groupCd.value, textStoreOf(userData, loadedStore.value), mc, rows);
      if (res.data.RESULT_CD !== "00") throw new Error("상세·고시·팝업정보: " + (res.data.RESULT_NM || "저장 실패"));
      const tm = new Map(textMap.value);
      rows.forEach(([type, l, text]) => tm.set(tkey(type, mc, l), text));
      textMap.value = tm;
      orig.text = keyText();
      done.push("상세·고시·팝업정보");
    }
    if (changed.value.name) {
      await saveNameTr(mc);
      done.push("메뉴명 번역");
    }
    if (changed.value.link) {
      const list = linkList();
      const res = await tpSaveLinks(groupCd.value, loadedStore.value, [[mc, list.join(",")]]);
      if (res.data.RESULT_CD !== "00") throw new Error("추천상품: " + (res.data.RESULT_NM || "저장 실패"));
      const lm = new Map(linkMap.value);
      lm.set(mc, list);
      linkMap.value = lm;
      orig.link = keyLink();
      done.push("추천상품");
    }
    if (changed.value.option) {
      const note = await optSave();
      done.push("옵션" + (note ? ` (${note})` : ""));
    }
    Swal.fire({ title: "저장 되었습니다.", text: done.join(", "), icon: "success", confirmButtonText: "확인" });
  } catch (e) {
    fail(done.length ? `일부만 저장되었습니다 (${done.join(", ")})` : "저장이 실패되었습니다.", e);
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 옵션 (매장별 옵션메뉴 설정 MST01_011INS_03 과 같은 조회·저장. 그 화면은 고치지 않음) ----------
   - 메뉴를 태블릿 메뉴판(이 화면의 메뉴 목록) 기준으로 고름 → 1번 포스에 없는 메뉴도 고칠 수 있음
   - 필수 그룹의 선택 개수 0 막음, 미사용 메뉴는 추가 후보에서 뺌
   - 공통 그룹이 매장 전용(새 번호)으로 복사되면 그룹명 번역(mstMultilingual 종류 5)도 새 번호로 복사 */
const OPT_MAX_GROUPS = 20;
const OPT_MAX_MENUS = 21;
const optReady = ref(false);
const optMsg = ref("");
const optChains = ref([]);
const optGroups = ref([]);
const optMenus = ref([]);
const optTrCommon = ref(new Map()); // 공통 그룹 번역 : `${code}_${lang}` → 글 (매장코드 0)
const optDraft = ref([]);
const optOrigin = ref("[]");
const optAddGroupCd = ref("");
let optUid = 0;
const oNum = (v) => Number(v || 0);

const optMenuMap = computed(() => new Map(optMenus.value.map((m) => [oNum(m.lngCode), m])));
const optEffChain = computed(() => new Map(optChains.value.filter((c) => c.blnEffective == 1).map((c) => [oNum(c.lngCode), c])));
const optHasChain = (src, code) => optChains.value.some((c) => c.strSrc === src && oNum(c.lngCode) === code);
const optEffGroup = computed(() => new Map(optGroups.value.filter((g) => g.blnEffective == 1).map((g) => [oNum(g.lngCode), g])));
const optChainCd = computed(() => (cur.value ? oNum(optMenuMap.value.get(oNum(cur.value.menuCd))?.lngChain) : 0));
const optChainSrc = computed(() => optEffChain.value.get(optChainCd.value)?.strSrc ?? "");
const optSameMenus = computed(() => (optChainCd.value ? optMenus.value.filter((m) => oNum(m.lngChain) === optChainCd.value) : []));
const optCanReset = computed(() => !!optChainCd.value && optHasChain("S", optChainCd.value) && optHasChain("C", optChainCd.value));
const optMenuName = (code) => optMenuMap.value.get(code)?.strName ?? "(삭제된 메뉴)";
const optMenuOff = (code) => {
  const m = optMenuMap.value.get(code);
  return !m ? "삭제된 메뉴" : m.blnInactive == 1 ? "미사용" : "";
};
const optStoreTr = (code, l) => textMap.value.get(tkey(5, code, l)) || "";
const optTrOf = (code, src) => {
  const tr = {};
  NAME_LANGS.forEach((l) => (tr[l.id] = src === "S" ? optStoreTr(code, l.id) : optTrCommon.value.get(`${code}_${l.id}`) || ""));
  return tr;
};
const optNode = (code) => {
  const g = optEffGroup.value.get(oNum(code));
  optUid += 1;
  const base = { uid: "o" + optUid, code: oNum(code), find: "", add: "" };
  if (!g) return { ...base, src: "X", missing: true, name: `그룹 ${code}`, mustSel: 0, multiple: "0", menus: [], tr: { 1: "", 2: "", 4: "" } };
  return {
    ...base,
    src: g.strSrc,
    missing: false,
    name: g.strName,
    mustSel: g.blnMustSel == 1 ? 1 : 0,
    multiple: String(oNum(g.intMultiple)),
    menus: (g.menus || []).map(oNum),
    tr: optTrOf(oNum(code), g.strSrc),
  };
};
const optCore = (n) => [n.code, n.src, String(n.name || "").trim(), n.mustSel ? 1 : 0, oNum(n.multiple), n.menus];
const optTrKey = (n) => NAME_LANGS.map((l) => String(n.tr[l.id] ?? "").trim());
const optSnap = (nodes) => JSON.stringify(nodes.map((n) => [...optCore(n), optTrKey(n)]));
const optBuild = () => {
  const eff = optReady.value ? optEffChain.value.get(optChainCd.value) : null;
  optDraft.value = eff ? (eff.groups || []).map(optNode) : [];
  optOrigin.value = optSnap(optDraft.value);
  optAddGroupCd.value = "";
};
/** 이미 있는 그룹의 내용(이름·필수·개수·메뉴)을 고쳤는지. 번역만 고친 것은 넣지 않음 */
const optNodeChanged = (n) => {
  if (n.missing || n.src === "N") return false;
  const g = optEffGroup.value.get(n.code);
  if (!g) return false;
  return (
    String(n.name || "").trim() !== g.strName ||
    (n.mustSel ? 1 : 0) !== (g.blnMustSel == 1 ? 1 : 0) ||
    oNum(n.multiple) !== oNum(g.intMultiple) ||
    n.menus.join(",") !== (g.menus || []).map(oNum).join(",")
  );
};
const optMultipleBad = (n) => !n.missing && !!n.mustSel && oNum(n.multiple) < 1;
const optOtherUse = (code) => {
  let count = 0;
  optEffChain.value.forEach((c) => {
    if (oNum(c.lngCode) !== optChainCd.value && (c.groups || []).map(oNum).includes(code)) count += 1;
  });
  return count;
};
/** 추가할 수 있는 기존 그룹 : 이미 넣은 것, 선택연결에 걸리지 않은 추천 그룹(80001~89999)은 뺌 */
const optGroupCandidates = computed(() => {
  const used = new Set(optDraft.value.filter((n) => n.code).map((n) => n.code));
  const chained = new Set(optChains.value.flatMap((c) => c.groups || []).map(oNum));
  return [...optEffGroup.value.values()].filter((g) => {
    const code = oNum(g.lngCode);
    if (used.has(code)) return false;
    return !(code >= 80001 && code <= 89999 && !chained.has(code));
  });
});
/** 옵션 메뉴 후보 : 미사용 메뉴는 뺌 */
const optMenuCandidates = (n) => {
  const kw = String(n.find || "").trim().toLowerCase();
  return optMenus.value.filter((m) => m.blnInactive != 1 && (!kw || String(m.lngCode).includes(kw) || String(m.strName || "").toLowerCase().includes(kw)));
};
const optMove = (list, i, d) => {
  const j = i + d;
  [list[i], list[j]] = [list[j], list[i]];
};
const optAddNew = () => {
  if (optDraft.value.length >= OPT_MAX_GROUPS) return;
  optUid += 1;
  optDraft.value.push({ uid: "o" + optUid, code: 0, src: "N", missing: false, name: "", mustSel: 0, multiple: "1", menus: [], tr: { 1: "", 2: "", 4: "" }, find: "", add: "" });
};
const optAddExisting = () => {
  if (!optAddGroupCd.value) return warn("옵션그룹을 선택하세요.");
  if (optDraft.value.length >= OPT_MAX_GROUPS) return warn(`옵션그룹은 ${OPT_MAX_GROUPS}개까지 넣을 수 있습니다.`);
  optDraft.value.push(optNode(optAddGroupCd.value));
  optAddGroupCd.value = "";
};
const optAddMenu = (n) => {
  const code = oNum(n.add);
  if (!code) return warn("메뉴를 선택하세요.");
  if (n.menus.includes(code)) return warn("이미 넣은 메뉴입니다. 같은 메뉴는 한 번만 넣을 수 있습니다.");
  if (n.menus.length >= OPT_MAX_MENUS) return warn(`옵션 메뉴는 ${OPT_MAX_MENUS}개까지 넣을 수 있습니다.`);
  n.menus.push(code);
  n.add = "";
};
const optError = () => {
  if (optDraft.value.length > OPT_MAX_GROUPS) return `옵션그룹은 ${OPT_MAX_GROUPS}개까지 넣을 수 있습니다.`;
  const seen = new Set();
  for (const n of optDraft.value) {
    if (n.missing) return "삭제된 옵션그룹이 있습니다. [그룹 빼기]로 뺀 뒤 저장하세요.";
    if (n.code) {
      if (seen.has(n.code)) return `옵션그룹 [${n.name}] 이(가) 두 번 들어 있습니다.`;
      seen.add(n.code);
    }
    const name = String(n.name || "").trim();
    const trChanged = n.src !== "C" || optNodeChanged(n);
    if (trChanged) {
      for (const l of NAME_LANGS) {
        const msg = checkTpText(String(n.tr[l.id] ?? "").trim(), { max: 50 });
        if (msg) return `옵션그룹 [${name}] 번역 (${LANG_SHORT[l.id]}): ${msg}`;
      }
    }
    if (n.src !== "N" && !optNodeChanged(n)) continue;
    if (!name) return "옵션그룹명을 입력하세요.";
    if (name.length > 50) return `옵션그룹 [${name}] 의 이름은 50자까지 입력할 수 있습니다.`;
    if (n.menus.length === 0) return `옵션그룹 [${name}] 에 옵션 메뉴를 1개 이상 넣으세요.`;
    if (n.menus.length > OPT_MAX_MENUS) return `옵션그룹 [${name}] 의 옵션 메뉴는 ${OPT_MAX_MENUS}개까지 넣을 수 있습니다.`;
    if (n.menus.some((c) => !optMenuMap.value.has(c))) return `옵션그룹 [${name}] 에 삭제된 메뉴가 있습니다. [빼기]로 뺀 뒤 저장하세요.`;
    if (optMultipleBad(n)) return `옵션그룹 [${name}] : 필수 그룹의 선택 개수는 1 이상으로 입력하세요.`;
  }
  return "";
};
/** 옵션 데이터 (조회 때, 저장·되돌리기 뒤). 실패해도 다른 탭은 그대로 씀 */
const loadOptions = async () => {
  optReady.value = false;
  optMsg.value = "";
  if (!isCommonMenu) return;
  try {
    const [res, tr] = await Promise.all([getStoreOptionData(groupCd.value, storeCd.value), tpGetText(groupCd.value, 0)]);
    if (res.data.RESULT_CD != "00") throw new Error(res.data.RESULT_NM || "조회 실패");
    optChains.value = res.data.ChainList || [];
    optGroups.value = res.data.GroupList || [];
    optMenus.value = res.data.MenuList || [];
    const m = new Map();
    if (tr.data.RESULT_CD === "00")
      (tr.data.text || []).forEach((t) => {
        if (oNum(t.lngType) === 5) m.set(`${oNum(t.lngMenuCode)}_${oNum(t.lngLanguageID)}`, String(t.strText ?? ""));
      });
    optTrCommon.value = m;
    optReady.value = true;
  } catch (e) {
    optMsg.value = "옵션 정보를 불러오지 못했습니다: " + (e?.message || e);
  }
};
/** 매장 그룹 하나의 번역을 원하는 값으로 맞춤 (다르면 저장, 빈 글은 삭제) */
const optSyncTr = async (code, want) => {
  const rows = NAME_LANGS.filter((l) => optStoreTr(code, l.id) !== want[l.id]).map((l) => [5, l.id, want[l.id]]);
  if (!rows.length) return;
  const res = await tpSaveText(groupCd.value, loadedStore.value, code, rows);
  if (res.data.RESULT_CD !== "00") throw new Error("옵션그룹 번역: " + (res.data.RESULT_NM || "저장 실패"));
  const tm = new Map(textMap.value);
  rows.forEach(([, l, text]) => tm.set(tkey(5, code, l), text));
  textMap.value = tm;
};
/** 없어진 매장 전용 그룹의 번역 지움 (같은 번호가 다시 쓰일 때 옛 번역이 붙지 않게) */
const optCleanTr = async (before) => {
  for (const code of before) {
    if (optEffGroup.value.get(code)?.strSrc === "S") continue;
    await optSyncTr(code, { 1: "", 2: "", 4: "" });
  }
};
const optStoreCodes = () => [...optEffGroup.value.values()].filter((g) => g.strSrc === "S").map((g) => oNum(g.lngCode));
const optSave = async () => {
  const chain = optChainCd.value;
  const nodes = optDraft.value;
  const before = optStoreCodes();
  const structChanged = JSON.stringify(nodes.map(optCore)) !== JSON.stringify(JSON.parse(optOrigin.value).map((r) => r.slice(0, 6)));
  // 저장 뒤 줄 수 있게 원하는 번역을 먼저 정함 (공통 그룹이 복사되면 공통 번역을 그대로)
  const want = nodes.map((n) => {
    const w = {};
    NAME_LANGS.forEach((l) => (w[l.id] = String(n.tr[l.id] ?? "").trim()));
    return w;
  });
  if (structChanged) {
    const payload = nodes.map((n) =>
      n.src === "N" || optNodeChanged(n)
        ? { mode: n.src === "N" ? "N" : "U", code: n.src === "N" ? 0 : n.code, name: String(n.name || "").trim(), mustSel: n.mustSel ? 1 : 0, multiple: oNum(n.multiple), menus: [...n.menus] }
        : { mode: "K", code: n.code }
    );
    const res = await saveStoreOption(groupCd.value, loadedStore.value, chain, payload);
    if (res.data.RESULT_CD != "00") throw new Error("옵션: " + (res.data.RESULT_NM || "저장 실패"));
    await loadOptions();
    if (!optReady.value) throw new Error("옵션은 저장했지만 다시 읽지 못했습니다. 조회한 뒤 그룹명 번역을 확인하세요.");
  }
  // 저장된 그룹 번호 (새 그룹·복사된 그룹은 번호가 새로 붙으므로 순서로 맞춤)
  const saved = structChanged ? (optEffChain.value.get(chain)?.groups || []).map(oNum) : nodes.map((n) => n.code);
  let note = "";
  if (saved.length !== nodes.length) note = "그룹명 번역은 저장하지 못했습니다. 다시 조회해 확인하세요";
  else
    for (let i = 0; i < nodes.length; i += 1) {
      if (optEffGroup.value.get(saved[i])?.strSrc === "S") await optSyncTr(saved[i], want[i]);
    }
  await optCleanTr(before);
  optBuild();
  return note;
};
const optReset = async () => {
  if (!optCanReset.value) return;
  if (!(await ask("공통으로 되돌리기", `이 매장에서 고친 옵션 구성을 지우고 본사 공통 구성으로 되돌립니다. 메뉴 ${optSameMenus.value.length}개에 함께 적용됩니다. 되돌릴까요?`, "되돌리기")))
    return;
  try {
    store.state.loading = true;
    const before = optStoreCodes();
    const res = await resetStoreOption(groupCd.value, loadedStore.value, optChainCd.value);
    if (res.data.RESULT_CD != "00") throw new Error(res.data.RESULT_NM || "되돌리기 실패");
    await loadOptions();
    if (optReady.value) await optCleanTr(before);
    optBuild();
    Swal.fire({ title: "본사 공통 구성으로 되돌렸습니다.", icon: "success", confirmButtonText: "확인" });
  } catch (e) {
    fail("되돌리지 못했습니다.", e);
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 선택연결 지정 (slsMenu.lngChain 한 칸. 메뉴 코드 등록의 [옵션그룹선택]과 같은 값) ----------
   - 선택연결이 없는 메뉴도 이 화면에서 옵션을 넣을 수 있게 함. 위 [저장]과 따로 바로 저장
   - 브랜드 공통 메뉴라 모든 매장에 적용됨 → 본사 계정만 (메뉴명 번역과 같은 기준) */
const optChainPick = ref("-1");
const optChainEdit = ref(false);
const optChainOptions = computed(() => {
  const m = new Map();
  optChains.value.forEach((c) => {
    const code = oNum(c.lngCode);
    if (code <= 0) return;
    const o = m.get(code) || { code, name: "", srcC: false, srcS: false, count: 0 };
    if (c.strSrc === "C") o.srcC = true;
    else o.srcS = true;
    if (!o.name || c.blnEffective == 1) o.name = String(c.strName ?? "").trim() || o.name;
    m.set(code, o);
  });
  optMenus.value.forEach((x) => {
    const code = oNum(x.lngChain);
    if (code <= 0) return;
    const o = m.get(code) || { code, name: "", srcC: false, srcS: false, count: 0 };
    o.count += 1;
    m.set(code, o);
  });
  return [...m.values()]
    .sort((a, b) => a.code - b.code)
    .map((o) => ({ ...o, src: o.srcC ? "공통" : o.srcS ? "이 매장 전용" : "구성 없음" }));
});
const optOpenChainEdit = () => {
  if (changed.value.option) return warn("고치던 옵션 구성이 있습니다. 먼저 저장한 뒤 선택연결을 바꾸세요.");
  optChainPick.value = "-1";
  optChainEdit.value = !optChainEdit.value;
};
const optSetChain = async () => {
  if (!cur.value || !optReady.value || nameReadOnly) return;
  if (changed.value.option) return warn("고치던 옵션 구성이 있습니다. 먼저 저장한 뒤 선택연결을 바꾸세요.");
  const m = cur.value;
  const pick = Number(optChainPick.value);
  const from = optChainCd.value;
  if (pick === from) return warn("지금 쓰는 선택연결입니다.");
  const target = optChainOptions.value.find((c) => c.code === pick);
  if (pick > 0 && !target) return warn("선택연결을 고르세요.");
  const what =
    pick === -1
      ? "새 선택연결 번호를 만들어 지정합니다."
      : pick === 0
        ? "선택연결을 없앱니다. 이 메뉴는 옵션 없는 메뉴가 됩니다."
        : `선택연결 ${pick}${target.name ? " " + target.name : ""}(으)로 지정합니다. 이 선택연결을 쓰는 메뉴 ${target.count}개와 옵션 구성을 함께 씁니다.`;
  const lose = from ? ` 지금 선택연결 ${from}의 옵션 구성은 이 메뉴에 더 이상 적용되지 않습니다.` : "";
  if (!(await ask("선택연결", `${m.menuNm} : ${what}${lose} 브랜드 공통 메뉴라 모든 매장에 함께 적용됩니다. 계속할까요?`, from ? "바꾸기" : "지정")))
    return;
  try {
    store.state.loading = true;
    const res = await tpSaveMenuChain(groupCd.value, m.menuCd, pick);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "저장 실패");
    const saved = oNum(res.data.CHAIN_CD);
    const code = oNum(m.menuCd);
    optMenus.value = optMenus.value.map((x) => (oNum(x.lngCode) === code ? { ...x, lngChain: saved } : x));
    optChainEdit.value = false;
    optChainPick.value = "-1";
    optBuild();
    Swal.fire({
      title: saved ? `선택연결 ${saved}(으)로 지정했습니다.` : "선택연결을 없앴습니다.",
      text: saved ? "이제 옵션그룹을 넣고 [저장]하세요. POS 환경수신 후 반영됩니다." : "POS 환경수신 후 반영됩니다.",
      icon: "success",
      confirmButtonText: "확인",
    });
  } catch (e) {
    fail("선택연결을 저장하지 못했습니다.", e);
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 추천 그룹 만들기·수정 (MST37_078INS 와 같은 규칙) ---------- */
const groupPopup = ref(false);
const emptyGroup = () => ({ code: "", ko: "", en: "", zh: "", ja: "", menus: [] });
const gform = ref(emptyGroup());
const gOrigin = ref("");
const addMenuCd = ref("");
const gKey = (g) => JSON.stringify([g.ko, g.en, g.zh, g.ja, g.menus]);
const gDirty = computed(() => gKey(gform.value) !== gOrigin.value);
const gAck = ref(new Set()); // 이미 알린 겹침 (메뉴를 넣을 때 알린 것은 저장 때 다시 묻지 않음)
const setGroupForm = (g) => {
  gform.value = { ...g, menus: [...g.menus] };
  gOrigin.value = gKey(gform.value);
  addMenuCd.value = "";
  gAck.value = new Set();
};
const linkCount = (code) => [...linkMap.value.values()].filter((list) => list.includes(String(code))).length;
/* 화면 값 기준 메뉴별 연결 (열어 둔 메뉴는 입력 중인 값) */
const liveLinks = () => {
  const lm = new Map(linkMap.value);
  if (cur.value) lm.set(cur.value.menuCd, linkList());
  return lm;
};
/* 그룹 g 를 붙인 메뉴마다, 같은 메뉴에 붙은 다른 그룹과 겹치는 메뉴 → [{ key, text }] (1-4) */
const groupClashes = (g, only = g.menus) => {
  const out = [];
  if (!g.code) return out;
  for (const [mc, list] of liveLinks()) {
    if (!list.includes(g.code)) continue;
    for (const other of list) {
      if (other === g.code) continue;
      const om = groupMap.value.get(other)?.menus || [];
      const both = only.filter((x) => om.includes(x));
      if (both.length)
        out.push({
          key: `${mc}|${other}|${both.join(",")}`,
          keys: both.map((x) => `${mc}|${other}|${x}`),
          text: `${menuNameOf(mc)}: '${groupMap.value.get(other)?.ko ?? other}'와 ${both.map(menuNameOf).join(", ")}`,
        });
    }
  }
  return out;
};
/* 그룹 창 : 숨김 이유 + 이 그룹을 붙인 메뉴 자신 (그 메뉴에서는 빠짐, 2-7) */
const popupHidden = (mc) => {
  const k = String(mc);
  const why = [];
  const code = gform.value.code;
  if (code && (liveLinks().get(k) || []).includes(code)) why.push("이 그룹을 붙인 메뉴 자신(그 메뉴에서는 빠짐)");
  if (groupHidden(k)) why.push(groupHidden(k));
  return why.join(", ");
};

const openGroupPopup = () => {
  if (!searched.value) return warn("조회를 먼저 진행해주세요.");
  setGroupForm(emptyGroup());
  groupPopup.value = true;
};
const confirmGroupDiscard = async () =>
  !gDirty.value || (await ask("저장하지 않은 그룹 내용이 있습니다.", "입력한 그룹 내용을 버릴까요?"));
const closeGroupPopup = async () => {
  if (!(await confirmGroupDiscard())) return;
  groupPopup.value = false;
};
const pickGroup = async (g) => {
  if (gform.value.code === g.code) return;
  if (!(await confirmGroupDiscard())) return;
  setGroupForm(g);
};
const newGroup = async () => {
  if (!(await confirmGroupDiscard())) return;
  setGroupForm(emptyGroup());
};
const addMenu = async () => {
  if (!addMenuCd.value) return warn("메뉴를 선택하세요.");
  if (gform.value.menus.includes(addMenuCd.value)) return warn("이미 넣은 메뉴입니다. 같은 메뉴는 한 번만 넣을 수 있습니다.");
  if (gform.value.menus.length >= 21) return warn("추천 메뉴는 21개까지 넣을 수 있습니다.");
  // 1-4 넣는 메뉴가 같은 메뉴에 붙은 다른 그룹에 이미 있으면 알림
  const clash = groupClashes(gform.value, [addMenuCd.value]);
  if (clash.length) {
    const ok = await ask(
      "같은 메뉴에 붙은 다른 그룹과 겹칩니다",
      clash.slice(0, 5).map((c) => c.text).join(" / ") + (clash.length > 5 ? ` 외 ${clash.length - 5}건` : "") +
        ". 같은 메뉴는 앞 그룹에만 보이고 뒤 그룹에서는 빠집니다. 그래도 넣을까요?",
      "넣기"
    );
    if (!ok) return;
    clash.forEach((c) => c.keys.forEach((k) => gAck.value.add(k)));
  }
  gform.value.menus.push(addMenuCd.value);
  addMenuCd.value = "";
};
const moveMember = (i, d) => {
  const list = gform.value.menus;
  const j = i + d;
  [list[i], list[j]] = [list[j], list[i]];
};
const reloadGroups = async () => {
  const res = await tpGetGroups(groupCd.value, textStoreOf(userData, loadedStore.value), loadedStore.value);
  if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "추천 그룹 조회 실패");
  parseGroups(res);
};

const saveGroup = async () => {
  const g = gform.value;
  if (!String(g.ko).trim()) return warn("제목(국)을 입력하세요.");
  for (const l of TP_LANGS) {
    const msg = checkTpText(g[l.key], { max: 50 });
    if (msg) return warn(`제목 (${LANG_SHORT[l.id]}): ${msg}`);
  }
  if (g.menus.length === 0) return warn("추천 메뉴를 하나 이상 넣으세요.");
  if (new Set(g.menus).size !== g.menus.length) return warn("같은 메뉴가 두 번 들어 있습니다. 한 번만 넣으세요.");
  // 1-4 이 그룹을 붙인 메뉴에서 다른 그룹과 메뉴가 겹치면 알림
  const clash = groupClashes(g).filter((c) => c.keys.some((k) => !gAck.value.has(k)));
  if (clash.length) {
    const ok = await ask(
      "같은 메뉴에 붙은 다른 그룹과 겹칩니다",
      clash.slice(0, 5).map((c) => c.text).join(" / ") + (clash.length > 5 ? ` 외 ${clash.length - 5}건` : "") +
        ". 같은 메뉴는 앞 그룹에만 보이고 뒤 그룹에서는 빠집니다. 그래도 저장할까요?",
      "저장"
    );
    if (!ok) return;
  }
  if (g.menus.every((mc) => groupHidden(mc))) {
    const ok = await ask("모든 메뉴가 숨겨집니다", "이 그룹의 메뉴가 전부 태블릿에서 숨겨지는 메뉴라 그룹이 보이지 않습니다. 그래도 저장할까요?", "저장");
    if (!ok) return;
  }
  try {
    store.state.loading = true;
    const res = await tpSaveGroup(groupCd.value, textStoreOf(userData, loadedStore.value), g.code || 0, g, g.menus);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "저장 실패");
    const code = String(res.data.CODE);
    await reloadGroups();
    const saved = groups.value.find((x) => x.code === code);
    setGroupForm(saved || { ...g, code });
    Swal.fire({ title: "그룹이 저장 되었습니다.", icon: "success", confirmButtonText: "확인" });
  } catch (e) {
    fail("저장이 실패되었습니다.", e);
  } finally {
    store.state.loading = false;
  }
};

const deleteGroup = async () => {
  const g = gform.value;
  if (!g.code) return;
  const affected = [...linkMap.value.entries()].filter(([, list]) => list.includes(g.code));
  const ok = await ask(
    `추천 그룹 '${g.ko}' 삭제`,
    affected.length ? `이 매장에서 이 그룹을 붙인 메뉴 ${affected.length}개에서도 뺍니다. 삭제할까요?` : "삭제할까요?",
    "삭제"
  );
  if (!ok) return;
  try {
    store.state.loading = true;
    const res = await tpDeleteGroup(groupCd.value, textStoreOf(userData, loadedStore.value), g.code);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "삭제 실패");
    if (affected.length) {
      const rows = affected.map(([mc, list]) => [mc, list.filter((c) => c !== g.code).join(",")]);
      const res2 = await tpSaveLinks(groupCd.value, loadedStore.value, rows);
      if (res2.data.RESULT_CD !== "00") throw new Error(res2.data.RESULT_NM || "연결 정리 실패");
      const lm = new Map(linkMap.value);
      rows.forEach(([mc, s]) => lm.set(mc, s ? s.split(",") : []));
      linkMap.value = lm;
    }
    // 열어 둔 메뉴에서도 빼고, 저장된 값도 맞춤
    if (cur.value) {
      const i = f.links.indexOf(g.code);
      if (i >= 0) f.links.splice(i, 1);
      if (f.links.length === 0) f.rcmdUse = false;
      orig.link = (linkMap.value.get(cur.value.menuCd) || []).join(",");
    }
    await reloadGroups();
    setGroupForm(emptyGroup());
    Swal.fire({ title: "삭제 되었습니다.", icon: "success", confirmButtonText: "확인" });
  } catch (e) {
    fail("삭제가 실패되었습니다.", e);
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 로고·대기화면 ---------- */
const deployIdle = () => {
  if (!isRealStore(storeCd.value)) return warn("매장을 선택하세요.");
  return idleRef.value?.deploy();
};
</script>

<style scoped>
@import "./MST37_tp.css";
.tp-sections {
  display: flex;
  gap: 0.25rem;
  margin-top: 0.75rem;
  border-bottom: 1px solid #d1d5db;
}
.tp-section {
  padding: 0.45rem 1.4rem;
  border: 1px solid transparent;
  border-bottom: none;
  border-radius: 0.375rem 0.375rem 0 0;
  color: #4b5563;
  font-size: 0.9rem;
}
.tp-section.is-active {
  border-color: #d1d5db;
  background: #fff;
  color: #111827;
  font-weight: 700;
  margin-bottom: -1px;
}
.tp-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr);
  gap: 1rem;
  margin-top: 0.75rem;
}
.tp-list {
  height: 68vh;
  overflow: auto;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
}
.tp-editor {
  height: 68vh;
  overflow: auto;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
}
.tp-editor__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}
.tp-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  border-bottom: 2px solid #1f2937;
  margin-bottom: 0.75rem;
}
.tp-tab {
  padding: 0.4rem 0.9rem;
  border-radius: 0.375rem 0.375rem 0 0;
  background: #f3f4f6;
  color: #4b5563;
  font-size: 0.85rem;
}
.tp-tab.is-active {
  background: #1f2937;
  color: #fff;
  font-weight: 700;
}
.tp-tab__err {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 0.95rem;
  height: 0.95rem;
  margin-left: 0.3rem;
  border-radius: 9999px;
  background: #dc2626;
  color: #fff;
  font-size: 0.65rem;
}
.tp-form__row {
  display: flex;
  gap: 0.75rem;
  padding: 0.55rem 0;
  border-bottom: 1px solid #f1f5f9;
}
.tp-form__label {
  flex: 0 0 8.5rem;
  padding-top: 0.35rem;
  font-weight: 600;
  font-size: 0.875rem;
}
.tp-form__field {
  flex: 1;
  min-width: 0;
  font-size: 0.875rem;
}
.tp-form__field .tp-note {
  margin-top: 0.25rem;
}
.tp-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
  margin: 0.2rem 0;
}
.tp-err {
  margin-top: 0.3rem;
  color: #dc2626;
  font-size: 0.8rem;
}
.tp-warn-text {
  margin-top: 0.2rem;
  color: #b45309;
  font-size: 0.78rem;
}
.tp-count {
  text-align: right;
  font-size: 0.75rem;
  color: #6b7280;
}
span.tp-count {
  text-align: left;
}
.tp-menu-img {
  max-width: 220px;
  max-height: 160px;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  object-fit: contain;
}
.tp-name-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.25rem;
  max-width: 28rem;
}
.tp-name-row__lang {
  width: 4.5rem;
  font-size: 0.8125rem;
  color: #4b5563;
}
.tp-dot {
  color: #2563eb;
  font-size: 0.65rem;
}
.tp-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}
.tp-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  border-radius: 9999px;
  padding: 0.05rem 0.6rem;
  font-size: 0.78rem;
  font-weight: 700;
  background: #fff;
  color: #9ca3af;
  border: 1px dashed #d1d5db;
}
.tp-chip.is-on {
  color: #e4002b;
  border: 1px solid #e4002b;
}
.tp-chip.is-unknown {
  color: #6b7280;
  border: 1px solid #9ca3af;
  background: #f3f4f6;
}
.tp-chip__no {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1rem;
  height: 1rem;
  border-radius: 9999px;
  background: #e4002b;
  color: #fff;
  font-size: 0.65rem;
}
.tp-langs {
  display: flex;
  gap: 0.25rem;
  margin-bottom: 0.25rem;
}
.tp-lang {
  padding: 0.2rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 9999px;
  font-size: 0.8rem;
  color: #4b5563;
  background: #fff;
}
.tp-lang.is-active {
  border-color: #1f2937;
  background: #1f2937;
  color: #fff;
}
.tp-kv {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 0.3rem;
}
.tp-subtable {
  margin-top: 0.5rem;
  border: 1px solid #e5e7eb;
}
/* 그룹 칸(w-40)보다 넓어지지 않게 : 긴 제목이 ▲▼ · 빼기를 밀지 않음 (2-8) */
.tp-subtable .tp-ellipsis {
  max-width: 8rem;
}
.tp-member {
  display: inline-block;
  margin: 0.1rem 0.25rem 0.1rem 0;
  padding: 0 0.45rem;
  border-radius: 0.25rem;
  background: #f3f4f6;
  font-size: 0.78rem;
}
.tp-member.is-hidden {
  color: #9ca3af;
  text-decoration: line-through;
}
.tp-member__why {
  margin-left: 0.2rem;
  font-size: 0.72rem;
  color: #b45309;
  text-decoration: none;
}
.tp-btn--primary {
  background: #1f2937;
  border-color: #1f2937;
  color: #fff;
}
.tp-btn--primary:hover {
  background: #374151;
}
.tp-modal {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.35);
}
.tp-modal__box {
  width: min(70rem, 94vw);
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 0.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}
.tp-modal__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e5e7eb;
}
.tp-modal__body {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: 1rem;
  padding: 1rem;
  overflow: hidden;
  min-height: 0;
}
.tp-modal__list,
.tp-modal__edit {
  max-height: 72vh;
  overflow: auto;
}
.tp-opt {
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 8px 10px;
  margin-bottom: 8px;
}
.tp-opt__lbl {
  width: 5.5rem;
  flex: none;
  font-weight: 600;
  color: #374151;
}
.tp-opt-badge {
  font-size: 12px;
  padding: 1px 8px;
  border-radius: 9999px;
  background: #e5e7eb;
  color: #374151;
}
.tp-opt-badge.is-S {
  background: #fef3c7;
  color: #92400e;
}
.tp-opt-badge.is-N {
  background: #dbeafe;
  color: #1e40af;
}
.tp-opt-badge.is-X {
  background: #fee2e2;
  color: #991b1b;
}
.tp-memberrow {
  padding: 0.2rem 0;
  border-bottom: 1px solid #f3f4f6;
  gap: 0.35rem;
}
</style>
