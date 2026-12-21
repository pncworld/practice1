<!-- /*--############################################################################
# Filename : MST01_011INS_03.vue
# Description : 마스터관리 > 메뉴 마스터 > 매장별 옵션메뉴 설정
#   브랜드공통 메뉴를 쓰는 브랜드에서 매장별로 선택 연결·선택 그룹(옵션)을 다르게 설정한다.
#   왼쪽: 매장 1번 포스 메뉴키 / 오른쪽: 선택한 메뉴의 옵션 구성(연결그룹 → 선택 메뉴)
#   표시 규칙은 POS 다운로드와 같다(매장 행 우선, 매장에 없는 코드만 공통).
# Date : 2026-12-03
################################################################################*/ -->
<template>
  <div class="flex justify-between items-center w-full overflow-y-hidden">
    <PageName></PageName>
    <div class="flex justify-center mr-10 space-x-2 pr-5">
      <button
        @click="searchButton"
        class="button search md:w-auto w-14"
        :disabled="!isCommonBrand">
        조회
      </button>
      <button
        @click="saveButton"
        class="button save w-auto"
        :disabled="!isCommonBrand || !canSave">
        저장
      </button>
    </div>
  </div>

  <!-- 조회 AREA -->
  <div class="so-search">
    <PickStore
      compact-search-bar
      :compact-store-combo-max-rem="15"
      @update:storeCd="handleStoreCd"
      @storeNm="handleStoreNm"></PickStore>
  </div>

  <div v-if="!isCommonBrand" class="so-notice so-notice--warn">
    브랜드공통 메뉴를 쓰는 브랜드에서만 사용할 수 있는 화면입니다.
  </div>

  <div v-else class="so-wrap">
  <div class="so-body">
    <!-- ===================== 왼쪽: 메뉴키 ===================== -->
    <section class="so-left">
      <div class="so-panel-head">
        <h2 class="so-title">메뉴키 (1번 포스 기준)</h2>
        <div class="so-legend">
          <span class="so-legend-item"><i class="so-dot so-dot--opt"></i>옵션 있음</span>
          <span
            class="so-legend-item"
            title="지금은 선택 메뉴가 없지만, 메뉴에 선택 연결 번호가 있어 이 매장에서 선택 메뉴를 추가할 수 있습니다."
            ><i class="so-plus">+</i>옵션 추가 가능</span
          >
          <span class="so-legend-item"><i class="so-dot so-dot--store"></i>매장에서 수정</span>
          <span class="so-legend-item" title="선택한 메뉴와 같은 옵션 구성을 쓰는 메뉴입니다. 저장하면 함께 바뀝니다."
            ><i class="so-dot so-dot--same"></i>함께 바뀌는 메뉴</span
          >
        </div>
      </div>

      <div v-if="!afterSearch" class="so-empty">
        매장을 선택하고 [조회]를 누르세요.
      </div>
      <div v-else-if="screens.length == 0" class="so-empty">
        이 매장 1번 포스에 등록된 메뉴키가 없습니다. 메뉴키 설정(#)에서 먼저 메뉴키를 등록하세요.
      </div>
      <div v-else class="so-key-area">
        <!-- 화면키 5칸 x 2줄 -->
        <div class="so-part-label">
          <span class="so-part-tag so-part-tag--screen">화면키</span>
          화면을 고르면 아래에 그 화면의 메뉴키가 보입니다.
        </div>
        <div class="so-screen-keys">
          <button
            v-for="n in 10"
            :key="'s' + n"
            type="button"
            class="so-screen-key"
            :class="{
              'so-screen-key--on':
                pagedScreens[n - 1] && pagedScreens[n - 1].intScreenNo == openScreenNo,
              'so-screen-key--blank': !pagedScreens[n - 1],
            }"
            :disabled="!pagedScreens[n - 1]"
            @click="openScreen(pagedScreens[n - 1].intScreenNo)">
            <template v-if="pagedScreens[n - 1]">
              <span class="so-screen-key-name">{{ pagedScreens[n - 1].strScreenName }}</span>
              <span
                v-if="screenOptCount(pagedScreens[n - 1].intScreenNo) > 0"
                class="so-screen-count"
                :title="`옵션 있는 메뉴키 ${screenOptCount(pagedScreens[n - 1].intScreenNo)}개`">
                {{ screenOptCount(pagedScreens[n - 1].intScreenNo) }}
              </span>
            </template>
          </button>
        </div>
        <div class="so-pager" v-if="screenPages > 1">
          <button type="button" class="so-pager-step" :disabled="screenPage <= 1" @click="screenPage--">
            ‹ 이전
          </button>
          <span class="so-pager-count">화면키 <b>{{ screenPage }}</b> / {{ screenPages }} 페이지</span>
          <button
            type="button"
            class="so-pager-step"
            :disabled="screenPage >= screenPages"
            @click="screenPage++">
            다음 ›
          </button>
        </div>

        <!-- 메뉴키 5칸 x 6줄 -->
        <div class="so-part-label so-part-label--menu">
          <span class="so-part-tag so-part-tag--menu">메뉴키</span>
          <b class="so-part-screen">{{ openScreenName }}</b> 화면의 메뉴입니다. 메뉴를 누르면 오른쪽에 옵션 구성이
          보입니다.
        </div>
        <div class="so-menu-keys">
          <button
            v-for="(key, index) in pagedKeys"
            :key="'k' + index"
            type="button"
            class="so-menu-key"
            :class="{
              'so-menu-key--blank': !key,
              'so-menu-key--opt': key && keyInfo(key).hasOption,
              'so-menu-key--same': key && isSameChainKey(key),
              'so-menu-key--selected': key && selectedKey === key,
            }"
            :disabled="!key"
            @click="clickKey(key)">
            <template v-if="key">
              <span class="so-menu-key-code">{{ key.intKeyNo == 7 ? "묶음 " : "" }}{{ key.lngKeyscrNo }}</span>
              <span class="so-menu-key-price">{{
                key.intKeyNo == 7 ? "" : formatNumber(key.lngPrice) + "원"
              }}</span>
              <span class="so-menu-key-name">{{ key.strKeyName }}</span>
              <span class="so-menu-key-badges">
                <span v-if="keyInfo(key).hasOption" class="so-badge so-badge--opt">옵션</span>
                <span
                  v-else-if="keyInfo(key).canAdd"
                  class="so-plus"
                  title="지금은 선택 메뉴가 없습니다. 눌러서 선택 메뉴를 추가할 수 있습니다."
                  >+</span
                >
                <span v-if="keyInfo(key).storeMod" class="so-badge so-badge--store">매장</span>
              </span>
            </template>
          </button>
        </div>
        <div class="so-pager">
          <button type="button" class="so-pager-step" :disabled="keyPage <= 1" @click="keyPage--">
            ‹ 이전
          </button>
          <span class="so-pager-count">메뉴키 <b>{{ keyPage }}</b> / {{ keyPages }} 페이지</span>
          <button type="button" class="so-pager-step" :disabled="keyPage >= keyPages" @click="keyPage++">
            다음 ›
          </button>
        </div>
      </div>
    </section>

    <!-- ===================== 오른쪽: 옵션 구성 ===================== -->
    <section class="so-right">
      <div class="so-panel-head">
        <h2 class="so-title">옵션 구성</h2>
        <button
          type="button"
          class="pnc-sub-btn pnc-sub-btn--gray"
          :disabled="!canReset"
          title="이 매장에서 고친 내용을 지우고 본사 공통 구성으로 되돌립니다"
          @click="resetButton">
          공통으로 되돌리기
        </button>
      </div>

      <div v-if="!afterSearch" class="so-empty">조회 후 왼쪽에서 메뉴키를 누르세요.</div>
      <div v-else-if="!selectedKey" class="so-empty">
        왼쪽에서 메뉴키를 누르면 그 메뉴의 옵션 구성이 보입니다.
      </div>
      <div v-else class="so-tree-wrap">
        <!-- 묶음 키: 안의 메뉴 고르기 -->
        <div v-if="selectedKey.intKeyNo == 7" class="so-tlu">
          <div class="so-tlu-title">묶음 [{{ selectedKey.strKeyName }}] 안의 메뉴 — 옵션을 볼 메뉴를 고르세요</div>
          <div class="so-tlu-list">
            <button
              v-for="code in tluMenus(selectedKey.lngKeyscrNo)"
              :key="'t' + code"
              type="button"
              class="so-tlu-item"
              :class="{
                'so-tlu-item--on': code == selectedMenuCd,
                'so-tlu-item--opt': chainState(menuChain(code)).hasOption,
              }"
              @click="pickTluMenu(code)">
              {{ menuName(code) }}
              <i v-if="chainState(menuChain(code)).canAdd" class="so-plus">+</i>
            </button>
            <span v-if="tluMenus(selectedKey.lngKeyscrNo).length == 0" class="so-muted">
              묶음 안에 메뉴가 없습니다.
            </span>
          </div>
        </div>

        <div v-if="!selectedMenuCd" class="so-empty so-empty--inner">묶음 안의 메뉴를 고르세요.</div>
        <template v-else>
          <!-- 선택한 메뉴 요약 -->
          <div class="so-menu-head">
            <div class="so-menu-head-name">
              <span class="so-menu-head-code">{{ selectedMenuCd }}</span>
              {{ menuName(selectedMenuCd) }}
              <span class="so-menu-head-price">{{ formatNumber(menuPrice(selectedMenuCd)) }}원</span>
            </div>
            <div class="so-menu-head-state">
              <template v-if="chainCd == 0">선택 연결 번호 없음</template>
              <template v-else>
                선택 연결 {{ chainCd }}
                <span v-if="chainSrc == 'S'" class="so-badge so-badge--store">매장에서 수정함</span>
                <span v-else-if="chainSrc == 'C'" class="so-badge so-badge--common">공통 그대로</span>
                <span v-else class="so-badge so-badge--none">등록된 구성 없음</span>
                <span v-if="isDirty" class="so-badge so-badge--dirty">저장 전</span>
              </template>
            </div>
          </div>

          <div v-if="chainCd == 0" class="so-notice so-notice--warn">
            이 메뉴에는 선택 연결 번호가 없어 매장에서 옵션을 달 수 없습니다. 본사에서 메뉴에 선택 연결 번호를 먼저
            지정해야 합니다.
          </div>
          <template v-else>
            <!-- 함께 적용되는 메뉴 -->
            <div class="so-notice so-notice--info">
              <div>
                이 옵션 구성은 메뉴 <b>{{ sameChainMenus.length }}개</b>에 함께 적용됩니다.
                <span v-if="sameChainMenus.length > 1">
                  (이 포스 메뉴키에 있는 메뉴 {{ sameChainOnKeyCount }}개)
                </span>
                <button
                  v-if="sameChainMenus.length > 1"
                  type="button"
                  class="so-link"
                  @click="showSameMenus = !showSameMenus">
                  {{ showSameMenus ? "접기" : "메뉴 보기" }}
                </button>
              </div>
              <div v-if="showSameMenus" class="so-chip-list">
                <span
                  v-for="m in sameChainMenus"
                  :key="'sm' + m.lngCode"
                  class="so-chip"
                  :class="{ 'so-chip--off': !onKeyMenuSet.has(m.lngCode) }"
                  :title="onKeyMenuSet.has(m.lngCode) ? '' : '이 포스 메뉴키에 없음'">
                  {{ m.strName }}
                </span>
              </div>
            </div>

            <!-- 공통 구성 비교 -->
            <div v-if="chainSrc == 'S' && commonView" class="so-compare">
              <button type="button" class="so-link" @click="showCommon = !showCommon">
                {{ showCommon ? "공통 구성 접기" : "본사 공통 구성 보기" }}
              </button>
              <ul v-if="showCommon" class="so-compare-list">
                <li class="so-compare-head">
                  본사가 만든 원래 구성입니다(비교용). 이 매장 POS 에는 아래 매장 구성이 적용됩니다. [공통으로
                  되돌리기]를 누르면 이 구성으로 돌아갑니다.
                </li>
                <li v-for="g in commonView" :key="'cv' + g.code">
                  <b>{{ g.name }}</b>
                  <span class="so-muted"> ({{ g.mustSel ? "필수" : "선택" }}·{{ g.multiple }}개)</span>
                  :
                  <template v-if="g.menus.length > 0">{{ g.menus.join(", ") }}</template>
                  <span v-else class="so-muted">선택 메뉴 없음</span>
                </li>
                <li v-if="commonView.length == 0" class="so-muted">공통 구성에는 연결그룹이 없습니다.</li>
              </ul>
            </div>

            <!-- 트리: 연결그룹 → 선택 메뉴 -->
            <div class="so-tree">
              <div v-if="draft.length == 0" class="so-empty so-empty--inner">
                연결그룹이 없습니다. 이대로 저장하면 이 매장에서는 이 구성에 옵션이 나오지 않습니다.
              </div>
              <div
                v-for="(node, gi) in draft"
                :key="node.uid"
                class="so-group"
                :class="{ 'so-group--missing': node.missing, 'so-group--changed': nodeChanged(node) }">
                <div class="so-group-row">
                  <button type="button" class="so-fold" @click="node.open = !node.open">
                    {{ node.open ? "▼" : "▶" }}
                  </button>
                  <span class="so-group-no">{{ gi + 1 }}</span>

                  <template v-if="node.editing && !node.missing">
                    <input
                      type="text"
                      class="so-input so-input--name"
                      maxlength="50"
                      placeholder="연결그룹 이름"
                      v-model="node.name" />
                    <select class="so-select" v-model.number="node.mustSel">
                      <option :value="1">필수</option>
                      <option :value="0">선택</option>
                    </select>
                    <input
                      type="text"
                      class="so-input so-input--num"
                      maxlength="2"
                      inputmode="numeric"
                      pattern="[0-9]*"
                      lang="en"
                      autocomplete="off"
                      title="선택 개수 (숫자만)"
                      v-model="node.multiple"
                      @keydown="multipleDigits(node).onKeydown"
                      @beforeinput="multipleDigits(node).onBeforeInput"
                      @paste="multipleDigits(node).onPaste"
                      @compositionstart="multipleDigits(node).onCompositionStart"
                      @compositionupdate="multipleDigits(node).onCompositionUpdate"
                      @compositionend="multipleDigits(node).onCompositionEnd"
                      @input="multipleDigits(node).onInput"
                      @focus="$event.target.select()"
                      @blur="node.multiple = toNum(node.multiple)" />
                    <span class="so-unit">개</span>
                    <button type="button" class="so-icon-btn so-icon-btn--ok" title="수정 끝" @click="node.editing = false">
                      확인
                    </button>
                  </template>
                  <template v-else>
                    <span class="so-group-name">{{ node.name }}</span>
                    <span v-if="!node.missing" class="so-group-attr">
                      {{ node.mustSel ? "필수" : "선택" }}·{{ toNum(node.multiple) }}개
                    </span>
                  </template>

                  <span v-if="node.missing" class="so-badge so-badge--warn">삭제된 그룹</span>
                  <span v-else-if="node.src == 'N'" class="so-badge so-badge--new">새 그룹</span>
                  <span v-else-if="node.src == 'S'" class="so-badge so-badge--store">매장</span>
                  <span v-else class="so-badge so-badge--common">공통</span>
                  <span v-if="node.src == 'C' && nodeChanged(node)" class="so-badge so-badge--dirty"
                    >매장 전용으로 복사</span
                  >
                  <span v-else-if="node.src == 'S' && nodeChanged(node)" class="so-badge so-badge--dirty">수정됨</span>

                  <span class="so-group-tools">
                    <button type="button" class="so-icon-btn" title="위로" :disabled="gi == 0" @click="moveGroup(gi, -1)">
                      ▲
                    </button>
                    <button
                      type="button"
                      class="so-icon-btn"
                      title="아래로"
                      :disabled="gi == draft.length - 1"
                      @click="moveGroup(gi, 1)">
                      ▼
                    </button>
                    <button
                      v-if="!node.missing && !node.editing"
                      type="button"
                      class="so-icon-btn"
                      title="이름·필수·개수 수정"
                      @click="node.editing = true">
                      ✎
                    </button>
                    <button type="button" class="so-icon-btn so-icon-btn--del" title="이 구성에서 빼기" @click="removeGroup(gi)">
                      ✕
                    </button>
                  </span>
                </div>

                <div v-if="node.src == 'S' && groupOtherUse(node.code).menus > 0" class="so-group-note">
                  이 그룹은 이 매장의 다른 구성 {{ groupOtherUse(node.code).chains }}개(메뉴
                  {{ groupOtherUse(node.code).menus }}개)에서도 씁니다. 고치면 함께 바뀝니다.
                </div>
                <div v-if="node.missing" class="so-group-note so-group-note--warn">
                  본사에서 삭제한 그룹입니다. ✕ 로 빼야 저장할 수 있습니다.
                </div>

                <ul v-if="node.open && !node.missing" class="so-menu-list">
                  <li v-if="node.menus.length == 0" class="so-menu-row so-menu-row--none">
                    선택 메뉴가 없는 빈 그룹입니다. POS 에는 이 그룹의 옵션이 나오지 않습니다.
                  </li>
                  <li v-for="(code, mi) in node.menus" :key="node.uid + '_' + mi + '_' + code" class="so-menu-row">
                    <span class="so-menu-row-code" title="메뉴코드">{{ code }}</span>
                    <span class="so-menu-row-name" :class="{ 'so-menu-row-name--gone': !menuMap.has(code) }">
                      {{ menuName(code) }}
                    </span>
                    <span class="so-menu-row-price">{{ formatNumber(menuPrice(code)) }}원</span>
                    <span class="so-group-tools">
                      <button type="button" class="so-icon-btn" title="위로" :disabled="mi == 0" @click="moveMenu(node, mi, -1)">
                        ▲
                      </button>
                      <button
                        type="button"
                        class="so-icon-btn"
                        title="아래로"
                        :disabled="mi == node.menus.length - 1"
                        @click="moveMenu(node, mi, 1)">
                        ▼
                      </button>
                      <button type="button" class="so-icon-btn so-icon-btn--del" title="선택 메뉴 빼기" @click="removeMenu(node, mi)">
                        ✕
                      </button>
                    </span>
                  </li>
                  <li class="so-menu-row so-menu-row--add">
                    <button
                      type="button"
                      class="so-add-btn"
                      :disabled="node.menus.length >= MAX_MENUS"
                      @click="openMenuPicker(node)">
                      + 선택 메뉴 추가
                    </button>
                    <span class="so-muted">({{ node.menus.length }}/{{ MAX_MENUS }})</span>
                  </li>
                </ul>
              </div>

              <div class="so-tree-foot">
                <button type="button" class="so-add-btn so-add-btn--new" :disabled="draft.length >= MAX_GROUPS" @click="addNewGroup">
                  + 새 연결그룹 만들기
                </button>
                <button type="button" class="so-add-btn" :disabled="draft.length >= MAX_GROUPS" @click="openGroupPicker">
                  + 있는 연결그룹에서 고르기
                </button>
                <span class="so-muted">({{ draft.length }}/{{ MAX_GROUPS }})</span>
              </div>
            </div>
          </template>
        </template>
      </div>
    </section>
  </div>
  </div>

  <!-- ===================== 선택 메뉴 고르기 팝업 ===================== -->
  <Teleport to="body">
    <div v-if="menuPicker.show" class="so-pop-mask">
      <div class="so-pop" role="dialog" aria-modal="true">
        <div class="so-pop-head">
          <h2 class="so-pop-title">선택 메뉴 추가</h2>
          <p class="so-pop-desc">
            [{{ menuPicker.groupName }}] 에 넣을 메뉴를 체크하세요. 이미 들어 있는 메뉴는 흐리게 보입니다. (남은 칸
            {{ menuPickerRoom }}개)
          </p>
        </div>
        <div class="so-pop-filter">
          <select class="so-select" v-model.number="menuPicker.major" @change="menuPicker.sub = -1">
            <option :value="-1">대분류 전체</option>
            <option v-for="g in majorList" :key="'mj' + g.code" :value="g.code">{{ g.name }}</option>
          </select>
          <select class="so-select" v-model.number="menuPicker.sub">
            <option :value="-1">소분류 전체</option>
            <option v-for="g in subListOf(menuPicker.major)" :key="'sb' + g.code" :value="g.code">{{ g.name }}</option>
          </select>
          <input
            type="text"
            class="so-input so-input--grow"
            placeholder="메뉴명(초성 가능)·코드"
            v-model="menuPicker.keyword" />
        </div>
        <div class="so-pop-body">
          <table class="so-table">
            <thead>
              <tr>
                <th class="so-col-check"></th>
                <th class="so-col-code">코드</th>
                <th>메뉴명</th>
                <th class="so-col-sub">분류</th>
                <th class="so-col-price">가격</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="m in menuPickerRows"
                :key="'mp' + m.lngCode"
                :class="{ 'so-row--off': menuPicker.exists.has(m.lngCode) }"
                @click="toggleMenuPick(m.lngCode)">
                <td class="so-col-check">
                  <input
                    type="checkbox"
                    :checked="menuPicker.exists.has(m.lngCode) || menuPicker.checked.has(m.lngCode)"
                    :disabled="menuPicker.exists.has(m.lngCode)"
                    @click.stop="toggleMenuPick(m.lngCode)" />
                </td>
                <td class="so-col-code">{{ m.lngCode }}</td>
                <td>{{ m.strName }}</td>
                <td class="so-col-sub">{{ m.strSubName }}</td>
                <td class="so-col-price">{{ formatNumber(m.lngPrice) }}</td>
              </tr>
              <tr v-if="menuPickerRows.length == 0">
                <td colspan="5" class="so-table-empty">조건에 맞는 메뉴가 없습니다.</td>
              </tr>
            </tbody>
          </table>
          <p v-if="menuPickerTotal > menuPickerRows.length" class="so-pop-more">
            {{ menuPickerTotal }}개 중 {{ menuPickerRows.length }}개만 보입니다. 분류나 메뉴명으로 좁혀 주세요.
          </p>
        </div>
        <div class="so-pop-foot">
          <span class="so-pop-msg">{{ menuPicker.msg }}</span>
          <button type="button" class="pnc-sub-btn pnc-sub-btn--rose" @click="confirmMenuPicker">
            <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
            </svg>
            추가 ({{ menuPicker.checked.size }})
          </button>
          <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="menuPicker.show = false">
            <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
            닫기
          </button>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- ===================== 연결그룹 고르기 팝업 ===================== -->
  <Teleport to="body">
    <div v-if="groupPicker.show" class="so-pop-mask">
      <div class="so-pop" role="dialog" aria-modal="true">
        <div class="so-pop-head">
          <h2 class="so-pop-title">연결그룹 고르기</h2>
          <p class="so-pop-desc">
            이 구성에 넣을 연결그룹을 체크하세요. 넣은 뒤에 이 매장에 맞게 고칠 수 있습니다. (남은 칸
            {{ MAX_GROUPS - draft.length }}개)
          </p>
        </div>
        <div class="so-pop-filter">
          <input
            type="text"
            class="so-input so-input--grow"
            placeholder="연결그룹 이름(초성 가능)·코드·선택 메뉴명"
            v-model="groupPicker.keyword" />
        </div>
        <div class="so-pop-body">
          <table class="so-table">
            <thead>
              <tr>
                <th class="so-col-check"></th>
                <th class="so-col-code">코드</th>
                <th class="so-col-gname">연결그룹</th>
                <th class="so-col-attr">속성</th>
                <th>선택 메뉴</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="g in groupPickerRows" :key="'gp' + g.lngCode" @click="toggleGroupPick(g.lngCode)">
                <td class="so-col-check">
                  <input
                    type="checkbox"
                    :checked="groupPicker.checked.has(g.lngCode)"
                    @click.stop="toggleGroupPick(g.lngCode)" />
                </td>
                <td class="so-col-code">{{ g.lngCode }}</td>
                <td class="so-col-gname">
                  {{ g.strName }}
                  <span v-if="g.strSrc == 'S'" class="so-badge so-badge--store">매장</span>
                  <span v-else class="so-badge so-badge--common">공통</span>
                </td>
                <td class="so-col-attr">{{ g.blnMustSel ? "필수" : "선택" }}·{{ g.intMultiple }}개</td>
                <td class="so-col-menus">{{ g.menus.map(menuName).join(", ") }}</td>
              </tr>
              <tr v-if="groupPickerRows.length == 0">
                <td colspan="5" class="so-table-empty">넣을 수 있는 연결그룹이 없습니다.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="so-pop-foot">
          <span class="so-pop-msg">{{ groupPicker.msg }}</span>
          <button type="button" class="pnc-sub-btn pnc-sub-btn--rose" @click="confirmGroupPicker">
            <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
            </svg>
            추가 ({{ groupPicker.checked.size }})
          </button>
          <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="groupPicker.show = false">
            <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
            닫기
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import {
  getStoreOptionData,
  getStoreOptionKeyList,
  resetStoreOption,
  saveStoreOption,
} from "@/api/master";
import PageName from "@/components/pageName.vue";
import PickStore from "@/components/pickStore.vue";
import { insertPageLog } from "@/customFunc/customFunc";
import { matchNameWithChoseong } from "@/utils/choseongFilter";
import { makeDigitsOnlyHandlers } from "@/utils/inputRestrict";
import Swal from "sweetalert2";
import { computed, onMounted, reactive, ref } from "vue";
import { useStore } from "vuex";

const MAX_GROUPS = 20; // 선택 연결 1건에 넣을 수 있는 연결그룹 수 (lngChainGroup1~20)
const MAX_MENUS = 21; // 연결그룹 1개에 넣을 수 있는 선택 메뉴 수 (lngChainMenu1~21)
const POS_NO = 1; // 1번 포스 메뉴키 기준
const SCREEN_PER_PAGE = 10;
const KEY_PER_PAGE = 30;
const PICKER_LIMIT = 300;

const store = useStore();
const userData = store.state.userData;
const groupCd = ref(userData.lngStoreGroup);
/** 브랜드공통 메뉴를 쓰는 브랜드에서만 쓰는 화면 */
const isCommonBrand = computed(() => userData.lngCommonMenu == "1");

onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
});

/* ------------------------------------------------------------------ 조회 조건 */
const nowStoreCd = ref(0);
const nowStoreNm = ref("");
const afterSearch = ref(false);
/** 조회한 매장 (저장은 조회한 매장으로만 한다) */
const searchedStoreCd = ref(0);

const handleStoreCd = (newValue) => {
  nowStoreCd.value = newValue;
  // 매장을 바꾸면 이전 매장 내용이 남지 않게 비운다
  if (Number(newValue || 0) != Number(searchedStoreCd.value || 0)) {
    clearAll();
  }
};
const handleStoreNm = (newValue) => {
  nowStoreNm.value = newValue;
};

/* ------------------------------------------------------------------ 조회 결과 */
const screens = ref([]);
const keys = ref([]);
const chains = ref([]);
const groups = ref([]);
const menus = ref([]);
const tlus = ref([]);

const toNum = (v) => Number(v || 0);

const menuMap = computed(() => new Map(menus.value.map((m) => [m.lngCode, m])));
/** POS 가 실제로 받는 선택 연결 (매장 행 우선, 매장에 없는 코드만 공통) */
const effChainMap = computed(
  () => new Map(chains.value.filter((c) => c.blnEffective == 1).map((c) => [c.lngCode, c]))
);
const commonChainMap = computed(
  () => new Map(chains.value.filter((c) => c.strSrc == "C").map((c) => [c.lngCode, c]))
);
const storeChainMap = computed(
  () => new Map(chains.value.filter((c) => c.strSrc == "S").map((c) => [c.lngCode, c]))
);
/** POS 가 실제로 받는 선택 그룹 */
const effGroupMap = computed(
  () => new Map(groups.value.filter((g) => g.blnEffective == 1).map((g) => [g.lngCode, g]))
);
const commonGroupMap = computed(
  () => new Map(groups.value.filter((g) => g.strSrc == "C").map((g) => [g.lngCode, g]))
);
/** 묶음(TLU) 코드 → 안의 메뉴 코드 목록 */
const tluMap = computed(() => {
  const map = new Map();
  tlus.value.forEach((t) => {
    if (!map.has(t.lngTLU)) map.set(t.lngTLU, []);
    map.get(t.lngTLU).push(t.lngMenu);
  });
  return map;
});
const tluMenus = (tluCode) => (tluMap.value.get(toNum(tluCode)) || []).filter((c) => menuMap.value.has(c));

const menuName = (code) => {
  const m = menuMap.value.get(code);
  return m ? m.strName : `(삭제된 메뉴 ${code})`;
};
const menuPrice = (code) => {
  const m = menuMap.value.get(code);
  return m ? m.lngPrice : 0;
};
const menuChain = (code) => {
  const m = menuMap.value.get(code);
  return m ? toNum(m.lngChain) : 0;
};
const formatNumber = (value) => toNum(value).toLocaleString("ko-KR");

/** 선택 연결 번호의 상태 */
const chainState = (code) => {
  if (!code) return { hasOption: false, canAdd: false, storeMod: false };
  const eff = effChainMap.value.get(code);
  // 선택 메뉴가 하나도 없는 빈 그룹만 있으면 POS 에 옵션이 나오지 않으므로 '옵션 있음' 으로 보지 않는다
  const hasOption =
    !!eff &&
    eff.groups.some((groupCode) => {
      const g = effGroupMap.value.get(groupCode);
      return !!g && g.menus.length > 0;
    });
  return {
    hasOption,
    // 선택 연결 번호는 있는데 선택 메뉴가 아직 없음 = 이 매장에서 추가할 수 있는 메뉴
    canAdd: !hasOption,
    storeMod: storeChainMap.value.has(code),
  };
};
/** 메뉴키 하나에 걸린 메뉴 코드 (묶음 키는 안의 메뉴 전부) */
const keyMenuCodes = (key) => {
  if (!key || !key.lngKeyscrNo) return [];
  return key.intKeyNo == 7 ? tluMenus(key.lngKeyscrNo) : [key.lngKeyscrNo];
};
const keyInfo = (key) => {
  let hasOption = false;
  let canAdd = false;
  let storeMod = false;
  keyMenuCodes(key).forEach((code) => {
    const st = chainState(menuChain(code));
    hasOption = hasOption || st.hasOption;
    canAdd = canAdd || st.canAdd;
    storeMod = storeMod || st.storeMod;
  });
  return { hasOption, canAdd, storeMod };
};
/** 이 포스 메뉴키에 올라 있는 메뉴 코드 (묶음 안의 메뉴 포함) */
const onKeyMenuSet = computed(() => {
  const set = new Set();
  keys.value.forEach((key) => keyMenuCodes(key).forEach((code) => set.add(code)));
  return set;
});

/* ------------------------------------------------------------------ 화면키·메뉴키 */
const screenPage = ref(1);
const keyPage = ref(1);
const openScreenNo = ref(null);

const screenPages = computed(() => Math.max(1, Math.ceil(screens.value.length / SCREEN_PER_PAGE)));
const pagedScreens = computed(() =>
  screens.value.slice((screenPage.value - 1) * SCREEN_PER_PAGE, screenPage.value * SCREEN_PER_PAGE)
);
const screenKeys = computed(() => keys.value.filter((k) => k.intScreenNo == openScreenNo.value));
const keyPages = computed(() => {
  const maxSeq = screenKeys.value.reduce((max, k) => Math.max(max, toNum(k.intKeySeq)), 0);
  return Math.max(1, Math.ceil(maxSeq / KEY_PER_PAGE));
});
/** 한 페이지 30칸 — intKeySeq 자리에 맞춰 놓는다 (메뉴키 설정(#)과 같은 배치) */
const pagedKeys = computed(() => {
  const cells = Array.from({ length: KEY_PER_PAGE }, () => null);
  screenKeys.value.forEach((k) => {
    const pos = toNum(k.intKeySeq) - (keyPage.value - 1) * KEY_PER_PAGE - 1;
    if (pos >= 0 && pos < KEY_PER_PAGE && k.lngKeyscrNo) cells[pos] = k;
  });
  return cells;
});
const openScreenName = computed(() => {
  const s = screens.value.find((item) => item.intScreenNo == openScreenNo.value);
  return s ? s.strScreenName : "";
});
/** 화면키별 옵션 있는 메뉴키 수 */
const screenOptMap = computed(() => {
  const map = new Map();
  keys.value.forEach((key) => {
    if (!key.lngKeyscrNo || !keyInfo(key).hasOption) return;
    map.set(key.intScreenNo, (map.get(key.intScreenNo) || 0) + 1);
  });
  return map;
});
const screenOptCount = (screenNo) => screenOptMap.value.get(screenNo) || 0;
const openScreen = (screenNo) => {
  if (openScreenNo.value != screenNo) keyPage.value = 1;
  openScreenNo.value = screenNo;
};

/* ------------------------------------------------------------------ 선택·편집 */
const selectedKey = ref(null);
const selectedMenuCd = ref(0);
const draft = ref([]);
const originSnapshot = ref("[]");
const showSameMenus = ref(false);
const showCommon = ref(false);
let uidSeq = 0;

const chainCd = computed(() => menuChain(selectedMenuCd.value));
/** 'S' 매장에서 수정함 / 'C' 공통 그대로 / '' 어디에도 구성 없음 */
const chainSrc = computed(() => {
  const eff = effChainMap.value.get(chainCd.value);
  return eff ? eff.strSrc : "";
});
const sameChainMenus = computed(() =>
  chainCd.value ? menus.value.filter((m) => toNum(m.lngChain) == chainCd.value) : []
);
const sameChainOnKeyCount = computed(
  () => sameChainMenus.value.filter((m) => onKeyMenuSet.value.has(m.lngCode)).length
);
const isSameChainKey = (key) => {
  if (!chainCd.value || selectedKey.value === key) return false;
  return keyMenuCodes(key).some((code) => menuChain(code) == chainCd.value);
};
/** 본사 공통 구성 (비교용, 읽기 전용) */
const commonView = computed(() => {
  const common = commonChainMap.value.get(chainCd.value);
  if (!common) return null;
  return common.groups.map((code) => {
    const g = commonGroupMap.value.get(code);
    return {
      code,
      name: g ? g.strName : `(삭제된 그룹 ${code})`,
      mustSel: g ? g.blnMustSel == 1 : false,
      multiple: g ? g.intMultiple : 0,
      menus: g ? g.menus.map(menuName) : [],
    };
  });
});

const makeNode = (code) => {
  const g = effGroupMap.value.get(code);
  uidSeq += 1;
  if (!g) {
    return {
      uid: "n" + uidSeq,
      code,
      src: "X",
      missing: true,
      name: `그룹 ${code}`,
      mustSel: 0,
      multiple: 0,
      menus: [],
      editing: false,
      open: true,
    };
  }
  return {
    uid: "n" + uidSeq,
    code,
    src: g.strSrc,
    missing: false,
    name: g.strName,
    mustSel: g.blnMustSel == 1 ? 1 : 0,
    multiple: toNum(g.intMultiple),
    menus: [...g.menus],
    editing: false,
    open: true,
  };
};
const snapshotOf = (nodes) =>
  JSON.stringify(
    nodes.map((n) => ({
      code: n.code,
      src: n.src,
      name: (n.name || "").trim(),
      mustSel: n.mustSel,
      multiple: toNum(n.multiple),
      menus: n.menus,
    }))
  );
const buildDraft = () => {
  const eff = effChainMap.value.get(chainCd.value);
  draft.value = eff ? eff.groups.map(makeNode) : [];
  originSnapshot.value = snapshotOf(draft.value);
  showSameMenus.value = false;
  showCommon.value = false;
};
const isDirty = computed(() => !!chainCd.value && snapshotOf(draft.value) != originSnapshot.value);
const canSave = computed(() => afterSearch.value && isDirty.value);
/** 매장 행이 있고 공통에도 같은 번호가 있을 때만 되돌릴 수 있다 */
const canReset = computed(
  () =>
    afterSearch.value &&
    !!chainCd.value &&
    storeChainMap.value.has(chainCd.value) &&
    commonChainMap.value.has(chainCd.value)
);

/** 이미 있는 그룹의 내용(이름·필수·개수·메뉴)을 고쳤는지 */
const nodeChanged = (node) => {
  if (node.missing || node.src == "N") return false;
  const g = effGroupMap.value.get(node.code);
  if (!g) return false;
  return (
    (node.name || "").trim() != g.strName ||
    node.mustSel != (g.blnMustSel == 1 ? 1 : 0) ||
    toNum(node.multiple) != toNum(g.intMultiple) ||
    node.menus.join(",") != g.menus.join(",")
  );
};
/** 매장 그룹이 이 구성 말고 다른 구성에서도 쓰이는지 (고치면 함께 바뀜) */
const groupOtherUse = (code) => {
  let chainCount = 0;
  let menuCount = 0;
  effChainMap.value.forEach((chain) => {
    if (chain.lngCode == chainCd.value || !chain.groups.includes(code)) return;
    chainCount += 1;
    menuCount += menus.value.filter((m) => toNum(m.lngChain) == chain.lngCode).length;
  });
  return { chains: chainCount, menus: menuCount };
};
// 선택 개수는 선택 메뉴 수와 무관하다 (같은 메뉴를 여러 개 고를 수 있다). 숫자만 입력, 두 자리(0~99)까지.
// 입력 중에는 문자열로 두고(지우는 도중 0 으로 바뀌지 않게) 입력칸을 벗어날 때 숫자로 바꾼다.
const MULTIPLE_DIGITS = 2;
const multipleDigitsMap = new WeakMap();
const multipleDigits = (node) => {
  let handlers = multipleDigitsMap.get(node);
  if (!handlers) {
    handlers = makeDigitsOnlyHandlers({
      setValue: (v) => {
        node.multiple = String(v).slice(0, MULTIPLE_DIGITS);
      },
    });
    multipleDigitsMap.set(node, handlers);
  }
  return handlers;
};

const confirmDiscard = async () => {
  if (!isDirty.value) return true;
  const result = await Swal.fire({
    title: "확인",
    text: "저장하지 않은 내용이 있습니다. 이동하면 수정한 내용이 초기화됩니다. 이동할까요?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "이동",
    cancelButtonText: "계속 수정",
    confirmButtonColor: "#f97316",
    allowOutsideClick: false,
  });
  return result.isConfirmed;
};

const clickKey = async (key) => {
  if (!key || selectedKey.value === key) return;
  if (!(await confirmDiscard())) return;
  selectedKey.value = key;
  if (key.intKeyNo == 7) {
    // 묶음 키: 안의 메뉴 중 옵션 있는 첫 메뉴를 바로 연다
    const list = tluMenus(key.lngKeyscrNo);
    const first = list.find((code) => chainState(menuChain(code)).hasOption);
    selectedMenuCd.value = first || (list.length == 1 ? list[0] : 0);
  } else {
    selectedMenuCd.value = key.lngKeyscrNo;
  }
  buildDraft();
};
const pickTluMenu = async (code) => {
  if (code == selectedMenuCd.value) return;
  if (!(await confirmDiscard())) return;
  selectedMenuCd.value = code;
  buildDraft();
};

const moveGroup = (index, step) => {
  const list = draft.value;
  const target = index + step;
  if (target < 0 || target >= list.length) return;
  [list[index], list[target]] = [list[target], list[index]];
};
const removeGroup = (index) => {
  draft.value.splice(index, 1);
};
const moveMenu = (node, index, step) => {
  const target = index + step;
  if (target < 0 || target >= node.menus.length) return;
  [node.menus[index], node.menus[target]] = [node.menus[target], node.menus[index]];
};
const removeMenu = (node, index) => {
  node.menus.splice(index, 1);
};
const addNewGroup = () => {
  if (draft.value.length >= MAX_GROUPS) return;
  uidSeq += 1;
  draft.value.push({
    uid: "n" + uidSeq,
    code: 0,
    src: "N",
    missing: false,
    name: "",
    mustSel: 0,
    multiple: 1,
    menus: [],
    editing: true,
    open: true,
  });
};

/* ------------------------------------------------------------------ 선택 메뉴 고르기 팝업 */
const menuPicker = reactive({
  show: false,
  node: null,
  groupName: "",
  major: -1,
  sub: -1,
  keyword: "",
  exists: new Set(),
  checked: new Set(),
  msg: "",
});
const majorList = computed(() => {
  const map = new Map();
  menus.value.forEach((m) => {
    if (m.lngMajor && !map.has(m.lngMajor)) map.set(m.lngMajor, { code: m.lngMajor, name: m.strMajorName });
  });
  return [...map.values()].sort((a, b) => a.code - b.code);
});
const subListOf = (major) => {
  const map = new Map();
  menus.value.forEach((m) => {
    if (!m.lngSubGroup || (major != -1 && m.lngMajor != major)) return;
    if (!map.has(m.lngSubGroup)) map.set(m.lngSubGroup, { code: m.lngSubGroup, name: m.strSubName });
  });
  return [...map.values()].sort((a, b) => a.code - b.code);
};
const menuPickerFiltered = computed(() => {
  const keyword = (menuPicker.keyword || "").trim();
  return menus.value.filter((m) => {
    if (menuPicker.major != -1 && m.lngMajor != menuPicker.major) return false;
    if (menuPicker.sub != -1 && m.lngSubGroup != menuPicker.sub) return false;
    if (!keyword) return true;
    return String(m.lngCode).includes(keyword) || matchNameWithChoseong(m.strName, keyword);
  });
});
const menuPickerTotal = computed(() => menuPickerFiltered.value.length);
const menuPickerRows = computed(() => menuPickerFiltered.value.slice(0, PICKER_LIMIT));
const menuPickerRoom = computed(() =>
  menuPicker.node ? MAX_MENUS - menuPicker.node.menus.length - menuPicker.checked.size : 0
);
const openMenuPicker = (node) => {
  menuPicker.node = node;
  menuPicker.groupName = (node.name || "").trim() || "새 연결그룹";
  menuPicker.major = -1;
  menuPicker.sub = -1;
  menuPicker.keyword = "";
  menuPicker.exists = new Set(node.menus);
  menuPicker.checked = new Set();
  menuPicker.msg = "";
  menuPicker.show = true;
};
const toggleMenuPick = (code) => {
  if (menuPicker.exists.has(code)) return;
  const next = new Set(menuPicker.checked);
  if (next.has(code)) {
    next.delete(code);
    menuPicker.msg = "";
  } else {
    if (menuPickerRoom.value <= 0) {
      menuPicker.msg = `선택 메뉴는 ${MAX_MENUS}개까지만 넣을 수 있습니다.`;
      return;
    }
    next.add(code);
    menuPicker.msg = "";
  }
  menuPicker.checked = next;
};
const confirmMenuPicker = () => {
  const node = menuPicker.node;
  if (!node) return;
  if (menuPicker.checked.size == 0) {
    menuPicker.msg = "추가할 메뉴를 체크하세요.";
    return;
  }
  // 목록에 보이는 순서(코드 순)대로 뒤에 붙인다
  menus.value.forEach((m) => {
    if (menuPicker.checked.has(m.lngCode) && node.menus.length < MAX_MENUS) node.menus.push(m.lngCode);
  });
  node.open = true;
  menuPicker.show = false;
};

/* ------------------------------------------------------------------ 연결그룹 고르기 팝업 */
const groupPicker = reactive({
  show: false,
  keyword: "",
  checked: new Set(),
  msg: "",
});
const groupPickerRows = computed(() => {
  const keyword = (groupPicker.keyword || "").trim();
  const used = new Set(draft.value.filter((n) => n.code).map((n) => n.code));
  // 테이블POS 추천 그룹(80001~89999, 선택 연결에 걸리지 않은 것)은 옵션이 아니므로 후보에서 뺀다
  // (추천 그룹은 MST37_073INS 추천상품 탭에서 관리. 선택 연결에 걸면 POS 에서 일반 옵션으로 주문됨)
  const chained = new Set(chains.value.flatMap((c) => c.groups || []).map((c) => toNum(c)));
  return [...effGroupMap.value.values()].filter((g) => {
    if (used.has(g.lngCode)) return false;
    if (g.lngCode >= 80001 && g.lngCode <= 89999 && !chained.has(toNum(g.lngCode))) return false;
    if (!keyword) return true;
    return (
      String(g.lngCode).includes(keyword) ||
      matchNameWithChoseong(g.strName, keyword) ||
      g.menus.some((code) => matchNameWithChoseong(menuName(code), keyword))
    );
  });
});
const openGroupPicker = () => {
  groupPicker.keyword = "";
  groupPicker.checked = new Set();
  groupPicker.msg = "";
  groupPicker.show = true;
};
const toggleGroupPick = (code) => {
  const next = new Set(groupPicker.checked);
  if (next.has(code)) {
    next.delete(code);
    groupPicker.msg = "";
  } else {
    if (draft.value.length + next.size >= MAX_GROUPS) {
      groupPicker.msg = `연결그룹은 ${MAX_GROUPS}개까지만 넣을 수 있습니다.`;
      return;
    }
    next.add(code);
    groupPicker.msg = "";
  }
  groupPicker.checked = next;
};
const confirmGroupPicker = () => {
  if (groupPicker.checked.size == 0) {
    groupPicker.msg = "추가할 연결그룹을 체크하세요.";
    return;
  }
  // 검색어로 가려진 것도 체크했으면 넣는다
  const used = new Set(draft.value.filter((n) => n.code).map((n) => n.code));
  effGroupMap.value.forEach((g) => {
    if (groupPicker.checked.has(g.lngCode) && !used.has(g.lngCode) && draft.value.length < MAX_GROUPS)
      draft.value.push(makeNode(g.lngCode));
  });
  groupPicker.show = false;
};

/* ------------------------------------------------------------------ 조회·저장 */
const warn = (text) =>
  Swal.fire({
    title: "경고",
    text,
    icon: "warning",
    confirmButtonColor: "#3085d6",
    allowOutsideClick: false,
  });

const clearAll = () => {
  afterSearch.value = false;
  searchedStoreCd.value = 0;
  screens.value = [];
  keys.value = [];
  chains.value = [];
  groups.value = [];
  menus.value = [];
  tlus.value = [];
  selectedKey.value = null;
  selectedMenuCd.value = 0;
  openScreenNo.value = null;
  draft.value = [];
  originSnapshot.value = "[]";
};

/** 서버에서 조회 — keepSelection 이면 보던 화면키·메뉴를 그대로 다시 연다 (저장 후 위치 유지) */
const loadData = async (keepSelection) => {
  const storeCd = nowStoreCd.value;
  const prev = keepSelection
    ? {
        screenNo: openScreenNo.value,
        screenPage: screenPage.value,
        keyPage: keyPage.value,
        key: selectedKey.value
          ? { screenNo: selectedKey.value.intScreenNo, seq: selectedKey.value.intKeySeq }
          : null,
        menuCd: selectedMenuCd.value,
      }
    : null;

  store.state.loading = true;
  try {
    const [resKey, resOpt] = await Promise.all([
      getStoreOptionKeyList(groupCd.value, storeCd, POS_NO),
      getStoreOptionData(groupCd.value, storeCd),
    ]);
    if (resKey.data.RESULT_CD != "00") throw new Error(resKey.data.RESULT_NM);
    if (resOpt.data.RESULT_CD != "00") throw new Error(resOpt.data.RESULT_NM);

    screens.value = resKey.data.ScreenList || [];
    keys.value = resKey.data.KeyList || [];
    chains.value = resOpt.data.ChainList || [];
    groups.value = resOpt.data.GroupList || [];
    menus.value = resOpt.data.MenuList || [];
    tlus.value = resOpt.data.TluList || [];
    searchedStoreCd.value = storeCd;
    afterSearch.value = true;

    selectedKey.value = null;
    selectedMenuCd.value = 0;
    draft.value = [];
    originSnapshot.value = "[]";

    if (prev && screens.value.some((s) => s.intScreenNo == prev.screenNo)) {
      openScreenNo.value = prev.screenNo;
      screenPage.value = Math.min(prev.screenPage, screenPages.value);
      keyPage.value = Math.min(prev.keyPage, keyPages.value);
      const key = prev.key
        ? keys.value.find((k) => k.intScreenNo == prev.key.screenNo && k.intKeySeq == prev.key.seq)
        : null;
      if (key) {
        selectedKey.value = key;
        selectedMenuCd.value = menuMap.value.has(prev.menuCd) ? prev.menuCd : 0;
        buildDraft();
      }
    } else {
      // 첫 화면키를 바로 연다
      screenPage.value = 1;
      keyPage.value = 1;
      openScreenNo.value = screens.value.length > 0 ? screens.value[0].intScreenNo : null;
    }
    return true;
  } catch (error) {
    clearAll();
    await warn(error && error.message ? error.message : "조회 중 오류가 발생했습니다.");
    return false;
  } finally {
    store.state.loading = false;
  }
};

const searchButton = async () => {
  if (!isCommonBrand.value) return;
  if (!toNum(nowStoreCd.value)) {
    await warn("매장을 선택하세요.");
    return;
  }
  if (!(await confirmDiscard())) return;
  await loadData(false);
};

/** 저장 전 화면에서 먼저 막을 수 있는 실수 */
const validateDraft = () => {
  if (draft.value.length > MAX_GROUPS) return `연결그룹은 ${MAX_GROUPS}개까지만 넣을 수 있습니다.`;
  const seenGroups = new Set();
  for (const node of draft.value) {
    if (node.missing) return "삭제된 연결그룹이 있습니다. ✕ 로 뺀 뒤 저장하세요.";
    if (node.code) {
      if (seenGroups.has(node.code))
        return `연결그룹 [${node.name}] 이(가) 두 번 들어 있습니다. 하나를 ✕ 로 뺀 뒤 저장하세요.`;
      seenGroups.add(node.code);
    }
    if (node.src != "N" && !nodeChanged(node)) continue;
    const name = (node.name || "").trim();
    if (new Set(node.menus).size != node.menus.length)
      return `연결그룹 [${name}] 에 같은 선택 메뉴가 두 번 들어 있습니다. 하나를 ✕ 로 뺀 뒤 저장하세요.`;
    if (!name) return "연결그룹 이름을 입력하세요.";
    if (name.length > 50) return `연결그룹 [${name}] 의 이름은 50자까지만 입력할 수 있습니다.`;
    if (node.menus.length == 0) return `연결그룹 [${name}] 에 선택 메뉴를 1개 이상 넣으세요.`;
    if (node.menus.length > MAX_MENUS) return `연결그룹 [${name}] 의 선택 메뉴는 ${MAX_MENUS}개까지만 넣을 수 있습니다.`;
    if (node.menus.some((code) => !menuMap.value.has(code)))
      return `연결그룹 [${name}] 에 본사에서 삭제한 메뉴가 있습니다. ✕ 로 뺀 뒤 저장하세요.`;
    if (!(toNum(node.multiple) >= 0)) return `연결그룹 [${name}] 의 선택 개수를 0 이상의 숫자로 입력하세요.`;
  }
  return "";
};

const saveButton = async () => {
  if (!canSave.value) return;
  if (!toNum(searchedStoreCd.value) || toNum(searchedStoreCd.value) != toNum(nowStoreCd.value)) {
    await warn("매장을 선택하고 다시 조회한 뒤 저장하세요.");
    return;
  }
  const message = validateDraft();
  if (message) {
    await warn(message);
    return;
  }
  const payload = draft.value.map((node) => {
    if (node.src == "N" || nodeChanged(node)) {
      return {
        mode: node.src == "N" ? "N" : "U",
        code: node.src == "N" ? 0 : node.code,
        name: (node.name || "").trim(),
        mustSel: node.mustSel ? 1 : 0,
        multiple: toNum(node.multiple),
        menus: [...node.menus],
      };
    }
    return { mode: "K", code: node.code };
  });

  const emptyNote = payload.length == 0 ? "\n연결그룹이 없어 이 매장에서는 옵션이 나오지 않습니다." : "";
  const result = await Swal.fire({
    title: "저장",
    text: `[${nowStoreNm.value}] 매장의 옵션 구성을 저장할까요?\n메뉴 ${sameChainMenus.value.length}개에 함께 적용됩니다.${emptyNote}`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "저장",
    cancelButtonText: "취소",
    confirmButtonColor: "#3085d6",
    allowOutsideClick: false,
    customClass: { htmlContainer: "so-swal-pre" },
  });
  if (!result.isConfirmed) return;

  store.state.loading = true;
  let ok = false;
  try {
    const res = await saveStoreOption(groupCd.value, searchedStoreCd.value, chainCd.value, payload);
    if (res.data.RESULT_CD != "00") throw new Error(res.data.RESULT_NM);
    ok = true;
  } catch (error) {
    store.state.loading = false;
    await warn(error && error.message ? error.message : "저장 중 오류가 발생했습니다.");
    return;
  }
  if (ok) {
    originSnapshot.value = snapshotOf(draft.value); // 다시 조회할 때 '버릴까요' 를 묻지 않게
    await loadData(true);
    Swal.fire({ title: "저장", text: "저장했습니다. POS 에서 마스터를 다시 받으면 반영됩니다.", icon: "success" });
  }
};

const resetButton = async () => {
  if (!canReset.value) return;
  const result = await Swal.fire({
    title: "공통으로 되돌리기",
    text: `[${nowStoreNm.value}] 매장에서 고친 내용을 지우고 본사 공통 구성으로 되돌립니다. 메뉴 ${sameChainMenus.value.length}개에 함께 적용됩니다. 되돌릴까요?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "되돌리기",
    cancelButtonText: "취소",
    confirmButtonColor: "#f97316",
    allowOutsideClick: false,
  });
  if (!result.isConfirmed) return;

  store.state.loading = true;
  try {
    const res = await resetStoreOption(groupCd.value, searchedStoreCd.value, chainCd.value);
    if (res.data.RESULT_CD != "00") throw new Error(res.data.RESULT_NM);
  } catch (error) {
    store.state.loading = false;
    await warn(error && error.message ? error.message : "되돌리는 중 오류가 발생했습니다.");
    return;
  }
  originSnapshot.value = snapshotOf(draft.value);
  await loadData(true);
  Swal.fire({ title: "되돌리기", text: "본사 공통 구성으로 되돌렸습니다.", icon: "success" });
};
</script>

<style scoped>
/* ===== 조회 AREA — 메뉴키 설정(#)과 같은 수치 ===== */
.so-search {
  --so-ctl-border: #cbd5e1;
  --so-ctl-w: 9.1rem;
  --so-label-gap: 1rem;
  --so-ctl-gap: 0.5rem;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  min-height: 3.25rem;
  margin: 0.75rem 0.5rem 0 1.25rem;
  padding: 0.5rem 0;
  background: #e5e7eb;
  border-radius: 0.5rem;
  container-type: inline-size;
}
.so-search :deep(> div) {
  --so-pad: min(8.8rem, 8.8cqi, max(2.5rem, calc((100cqi - 880px) / 2)));
  flex-wrap: wrap;
  justify-content: flex-start;
  column-gap: var(--so-ctl-gap);
  row-gap: 0.5rem;
  width: 100%;
  padding-inline: var(--so-pad);
  white-space: nowrap;
}
.so-search :deep(> div > div:first-child) {
  margin-right: calc(var(--so-label-gap) - var(--so-ctl-gap));
}
.so-search :deep(#storeGroup),
.so-search :deep(> div > div:nth-child(3) > select) {
  width: var(--so-ctl-w);
}
.so-search :deep(> div > div.relative.flex-1) {
  flex: 0 0 auto;
  width: 15rem;
}
.so-search :deep(select),
.so-search :deep(.pickstore-vs-shell) {
  border: 1px solid var(--so-ctl-border) !important;
}
.so-search :deep(select:focus) {
  border-color: #3b82f6 !important;
}

/* ===== 본문 =====
   높이 = 화면 아래 끝까지. 메뉴키 6줄이 남는 높이를 나눠 가져 세로 스크롤이 생기지 않게 한다.
   폭은 화면(viewport)이 아니라 이 영역 폭(.so-wrap)으로 잰다 — 왼쪽 메뉴를 펼쳐도 맞게 */
.so-wrap {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  margin-top: 0.75rem;
  padding: 0 0.5rem 0.5rem 1.25rem;
  container-type: inline-size;
}
.so-body {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  column-gap: 1.25rem;
  flex: 1 1 auto;
  min-height: 0;
}
.so-left,
.so-right {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
/* 아주 좁을 때만 위·아래로 쌓는다 (이때는 영역 전체가 세로로 스크롤) */
@container (max-width: 760px) {
  .so-body {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto;
    row-gap: 1rem;
    overflow-y: auto;
  }
  .so-key-area {
    flex: 0 0 auto;
    overflow: visible;
  }
  .so-menu-keys {
    flex: 0 0 auto;
  }
}
.so-panel-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem 0.75rem;
  min-height: 2.5rem;
  padding-bottom: 0.375rem;
  border-bottom: 1px solid #d1d5db;
}
.so-title {
  position: relative;
  padding-left: 0.75rem;
  font-size: 1.125rem;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
}
.so-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.2rem;
  bottom: 0.2rem;
  width: 4px;
  border-radius: 2px;
  background: #2563eb;
}
.so-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.875rem;
  font-size: 0.8125rem;
  color: #475569;
}
.so-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 0.3125rem;
  white-space: nowrap;
}
.so-dot {
  display: inline-block;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 0.1875rem;
}
.so-dot--opt {
  background: #ecfccb;
  border: 2px solid #84cc16;
}
.so-dot--store {
  background: #7c3aed;
}
.so-dot--same {
  background: #fff;
  border: 2px dashed #f97316;
}
.so-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  min-height: 8rem;
  padding: 1rem;
  color: #64748b;
  text-align: center;
}
.so-empty--inner {
  flex: 0 0 auto;
  min-height: 4rem;
  border: 1px dashed #cbd5e1;
  border-radius: 0.5rem;
  background: #f8fafc;
}
.so-muted {
  color: #94a3b8;
  font-size: 0.8125rem;
}
.so-link {
  margin-left: 0.375rem;
  color: #2563eb;
  font-size: 0.8125rem;
  text-decoration: underline;
}

/* ===== 메뉴키 ===== */
.so-key-area {
  --so-key-gap: 0.5rem;
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding-top: 0.5rem;
}
.so-screen-keys {
  display: grid;
  flex: 0 0 auto;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  grid-auto-rows: 2.125rem;
  gap: 0.375rem;
  min-width: 24rem;
}
/* 구역 이름표 — 화면키(남색) / 메뉴키(회색) */
.so-part-label {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  flex: 0 0 auto;
  min-width: 24rem;
  margin-bottom: 0.25rem;
  font-size: 0.8125rem;
  color: #64748b;
}
.so-part-label--menu {
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 2px solid #cbd5e1;
}
.so-part-tag {
  display: inline-flex;
  align-items: center;
  height: 1.375rem;
  padding: 0 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.8125rem;
  font-weight: 700;
  color: #fff;
}
.so-part-tag--screen {
  background: #fef9c3;
  color: #713f12;
}
.so-part-tag--menu {
  background: #475569;
}
.so-part-screen {
  color: #854d0e;
}
/* 화면키 — 노랑 바탕의 탭 모양 (아래 메뉴키는 흰 카드). 보라는 "매장에서 수정" 뜻이라 쓰지 않는다 */
.so-screen-keys {
  padding: 0.375rem;
  border-radius: 0.5rem;
  background: #fffef5;
  box-shadow: inset 0 0 0 1px #fef9c3;
}
.so-screen-key {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.3125rem;
  overflow: hidden;
  padding: 0 0.5rem;
  border: 1px solid #fdf3b0;
  border-radius: 9999px;
  background: #fff;
  font-size: 0.875rem;
  font-weight: 600;
  color: #713f12;
}
.so-screen-key-name {
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
/* 화면키 안의 옵션 있는 메뉴키 수 — 빨강 원 */
.so-screen-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 0.3125rem;
  border-radius: 9999px;
  background: #dc2626;
  color: #fff;
  font-size: 0.6875rem;
  font-weight: 700;
  line-height: 1;
}
.so-screen-key--blank {
  background: transparent;
  border-style: dashed;
  border-color: #fef9c3;
  cursor: default;
}
.so-screen-key--on {
  background: #fef9c3;
  border-color: #fde047;
  color: #713f12;
  font-weight: 700;
}
.so-pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  flex: 0 0 auto;
  min-width: 24rem;
  margin-top: 0.375rem;
  padding: 0.1875rem 0.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  background: #f8fafc;
}
.so-pager-step {
  height: 1.75rem;
  padding: 0 0.625rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
  color: #334155;
  font-size: 0.8125rem;
  font-weight: 600;
  white-space: nowrap;
}
.so-pager-step:disabled {
  border-color: #e2e8f0;
  color: #cbd5e1;
  cursor: default;
}
.so-pager-count {
  font-size: 0.8125rem;
  color: #64748b;
  white-space: nowrap;
}
.so-pager-count b {
  color: #0f172a;
}
.so-menu-keys {
  --so-menu-row-min: 3rem;
  --so-menu-row-max: 4.5rem;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  /* 6줄이 남는 높이를 똑같이 나눔 (최소 3rem ~ 최대 4.5rem) */
  grid-template-rows: repeat(6, minmax(var(--so-menu-row-min), 1fr));
  flex: 1 1 auto;
  min-height: calc(var(--so-menu-row-min) * 6 + var(--so-key-gap) * 5);
  max-height: calc(var(--so-menu-row-max) * 6 + var(--so-key-gap) * 5);
  gap: var(--so-key-gap);
  min-width: 24rem;
}
.so-menu-key {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-rows: auto minmax(0, 1fr);
  grid-template-areas:
    "code price"
    "name name";
  column-gap: 0.25rem;
  min-height: 0;
  overflow: hidden;
  padding: 0.1875rem 0.375rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  background: #fff;
  line-height: 1.2;
  text-align: left;
}
.so-menu-key--blank {
  background: #f8fafc;
  border-style: dashed;
  cursor: default;
}
.so-menu-key-code {
  grid-area: code;
  overflow: hidden;
  font-size: 0.6875rem;
  color: #94a3b8;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.so-menu-key-price {
  grid-area: price;
  font-size: 0.6875rem;
  color: #475569;
  white-space: nowrap;
}
.so-menu-key-name {
  grid-area: name;
  align-self: center;
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #0f172a;
  text-align: center;
}
/* 표시는 키 오른쪽 아래 모서리에 겹쳐 놓는다 (키가 낮아져도 줄이 늘지 않게) */
.so-menu-key-badges {
  position: absolute;
  right: 0.1875rem;
  bottom: 0.125rem;
  display: flex;
  gap: 0.125rem;
}
.so-menu-key-badges .so-badge {
  height: 0.9375rem;
  padding: 0 0.25rem;
  font-size: 0.625rem;
}
/* 선택 메뉴를 추가할 수 있는 메뉴 = 연두 원 안의 흰 +
   글자 + 는 작게 쓰면 뭉개져 보여서, 글자는 숨기고 막대 두 개로 그린다 (px 단위라 또렷함) */
.so-plus {
  position: relative;
  display: inline-block;
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  overflow: hidden;
  border-radius: 9999px;
  background: #65a30d;
  font-size: 0;
  line-height: 0;
  color: transparent;
}
.so-plus::before,
.so-plus::after {
  content: "";
  position: absolute;
  background: #fff;
}
.so-plus::before {
  top: 7px;
  left: 4px;
  width: 8px;
  height: 2px;
}
.so-plus::after {
  top: 4px;
  left: 7px;
  width: 2px;
  height: 8px;
}
/* 옵션 있는 키 = 연두 */
.so-menu-key--opt {
  background: #f7fee7;
  border: 2px solid #84cc16;
}
/* 선택한 메뉴와 같은 구성을 쓰는 키 = 주황 점선 */
.so-menu-key--same {
  outline: 2px dashed #f97316;
  outline-offset: -2px;
}
/* 선택한 키 = 주황 */
.so-menu-key--selected {
  background: #fff7ed;
  border: 2px solid #f97316;
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.25);
}
.so-menu-key--selected .so-menu-key-name {
  color: #9a3412;
}

/* ===== 표시(badge) ===== */
.so-badge {
  display: inline-flex;
  align-items: center;
  height: 1.125rem;
  padding: 0 0.375rem;
  border-radius: 0.25rem;
  font-size: 0.6875rem;
  font-weight: 700;
  white-space: nowrap;
}
.so-badge--opt {
  background: #65a30d;
  color: #fff;
}
.so-badge--store {
  background: #7c3aed;
  color: #fff;
}
.so-badge--common {
  background: #e2e8f0;
  color: #475569;
}
.so-badge--none {
  background: #f1f5f9;
  color: #94a3b8;
}
.so-badge--new {
  background: #65a30d;
  color: #fff;
}
.so-badge--dirty {
  background: #ffedd5;
  color: #c2410c;
  border: 1px solid #fdba74;
}
.so-badge--warn {
  background: #fee2e2;
  color: #b91c1c;
}

/* ===== 오른쪽: 옵션 구성 ===== */
.so-tree-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 0.75rem 0.25rem 0.5rem 0;
}
.so-tlu {
  padding: 0.5rem 0.625rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  background: #f8fafc;
}
.so-tlu-title {
  margin-bottom: 0.375rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #334155;
}
.so-tlu-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}
.so-tlu-item {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.1875rem 0.625rem;
  border: 1px solid #cbd5e1;
  border-radius: 9999px;
  background: #fff;
  font-size: 0.8125rem;
}
.so-tlu-item--opt {
  border-color: #84cc16;
  background: #f7fee7;
}
.so-tlu-item--on {
  border: 2px solid #f97316;
  background: #fff7ed;
  color: #9a3412;
  font-weight: 700;
}
.so-menu-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.25rem 0.75rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid #fdba74;
  border-radius: 0.5rem;
  background: #fff7ed;
}
.so-menu-head-name {
  font-size: 1rem;
  font-weight: 700;
  color: #9a3412;
}
.so-menu-head-code {
  margin-right: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
  color: #c2410c;
}
.so-menu-head-price {
  margin-left: 0.5rem;
  font-size: 0.8125rem;
  font-weight: 500;
  color: #7c2d12;
}
.so-menu-head-state {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.8125rem;
  color: #475569;
}
.so-notice {
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  line-height: 1.5;
}
.so-notice--info {
  border: 1px solid #bfdbfe;
  background: #eff6ff;
  color: #1e3a8a;
}
.so-notice--warn {
  border: 1px solid #fdba74;
  background: #fff7ed;
  color: #9a3412;
}
.so-body + .so-notice,
.so-search + .so-notice {
  margin: 0.75rem 0.5rem 0 1.25rem;
}
.so-chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-top: 0.375rem;
}
.so-chip {
  padding: 0.0625rem 0.5rem;
  border: 1px solid #93c5fd;
  border-radius: 9999px;
  background: #fff;
  font-size: 0.75rem;
  color: #1e3a8a;
}
.so-chip--off {
  border-color: #e2e8f0;
  color: #94a3b8;
}
.so-compare {
  font-size: 0.8125rem;
}
.so-compare .so-link {
  margin-left: 0;
}
.so-compare-list {
  margin-top: 0.375rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  background: #f8fafc;
  color: #334155;
  line-height: 1.6;
}
.so-compare-head {
  margin-bottom: 0.25rem;
  padding-bottom: 0.25rem;
  border-bottom: 1px dashed #cbd5e1;
  color: #64748b;
}
.so-tree {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.so-group {
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  background: #fff;
}
.so-group--changed {
  border-color: #fdba74;
}
.so-group--missing {
  border-color: #fca5a5;
  background: #fef2f2;
}
.so-group-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  min-height: 2.5rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.5rem 0.5rem 0 0;
  background: #f1f5f9;
}
.so-fold {
  width: 1.5rem;
  height: 1.5rem;
  font-size: 0.75rem;
  color: #475569;
}
.so-group-no {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.375rem;
  height: 1.375rem;
  border-radius: 9999px;
  background: #334155;
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
}
.so-group-name {
  font-size: 0.9375rem;
  font-weight: 700;
  color: #0f172a;
}
.so-group-attr {
  font-size: 0.8125rem;
  color: #475569;
}
.so-group-tools {
  display: inline-flex;
  gap: 0.1875rem;
  margin-left: auto;
}
.so-icon-btn {
  min-width: 1.625rem;
  height: 1.625rem;
  padding: 0 0.3125rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.3125rem;
  background: #fff;
  font-size: 0.75rem;
  color: #334155;
  line-height: 1;
}
.so-icon-btn:hover:not(:disabled) {
  background: #f1f5f9;
}
.so-icon-btn:disabled {
  color: #cbd5e1;
  cursor: default;
}
.so-icon-btn--del {
  color: #b91c1c;
}
.so-icon-btn--ok {
  border-color: #84cc16;
  background: #f7fee7;
  color: #3f6212;
  font-weight: 700;
}
.so-group-note {
  padding: 0.25rem 0.75rem;
  background: #f5f3ff;
  font-size: 0.75rem;
  color: #5b21b6;
}
.so-group-note--warn {
  background: #fef2f2;
  color: #b91c1c;
}
.so-menu-list {
  padding: 0.25rem 0.5rem 0.375rem 2.75rem;
}
.so-menu-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2rem;
  border-bottom: 1px solid #f1f5f9;
  font-size: 0.875rem;
}
.so-menu-row--add {
  border-bottom: 0;
}
.so-menu-row--none {
  color: #b45309;
  font-size: 0.8125rem;
}
.so-menu-row-code {
  flex: 0 0 5.5rem;
  color: #64748b;
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
}
.so-menu-row-name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: #0f172a;
}
.so-menu-row-name--gone {
  color: #b91c1c;
}
.so-menu-row-price {
  flex: 0 0 auto;
  color: #475569;
  font-size: 0.8125rem;
}
.so-menu-row .so-group-tools {
  margin-left: 0;
}
.so-add-btn {
  height: 1.75rem;
  padding: 0 0.625rem;
  border: 1px dashed #94a3b8;
  border-radius: 0.375rem;
  background: #fff;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #334155;
  white-space: nowrap;
}
.so-add-btn:hover:not(:disabled) {
  background: #f8fafc;
}
.so-add-btn:disabled {
  color: #cbd5e1;
  cursor: default;
}
.so-add-btn--new {
  border-color: #84cc16;
  background: #f7fee7;
  color: #3f6212;
}
.so-tree-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding-top: 0.25rem;
}
.so-input,
.so-select {
  height: 2rem;
  padding: 0 0.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
  font-size: 0.875rem;
}
.so-input:focus,
.so-select:focus {
  outline: none;
  border-color: #3b82f6;
}
.so-input--name {
  flex: 1 1 8rem;
  min-width: 6rem;
}
.so-input--grow {
  flex: 1 1 10rem;
  min-width: 0;
}
.so-input--num {
  flex: 0 0 3rem;
  width: 3rem;
  padding: 0 0.375rem;
  text-align: right;
}
.so-unit {
  flex: 0 0 auto;
  margin-left: -0.125rem;
  color: #475569;
  font-size: 0.8125rem;
}

/* ===== 팝업 — body 로 Teleport, 덮개 z-index 10050 ===== */
.so-pop-mask {
  position: fixed;
  inset: 0;
  z-index: 10050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.45);
}
.so-pop {
  display: flex;
  flex-direction: column;
  width: 46rem;
  max-width: 100%;
  max-height: calc(100vh - 2rem);
  border-radius: 0.75rem;
  background: #fff;
  box-shadow: 0 20px 45px rgba(15, 23, 42, 0.25);
  overflow: hidden;
}
.so-pop-head {
  padding: 1rem 1.5rem 0.75rem;
  border-bottom: 1px solid #e2e8f0;
}
.so-pop-head::before {
  content: "";
  display: inline-block;
  width: 4px;
  height: 1.125rem;
  margin-right: 0.5rem;
  border-radius: 2px;
  background: #2563eb;
  vertical-align: -2px;
}
.so-pop-title {
  display: inline;
  font-size: 1.125rem;
  font-weight: 700;
  color: #0f172a;
}
.so-pop-desc {
  margin-top: 0.375rem;
  font-size: 0.8125rem;
  color: #64748b;
}
.so-pop-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: #f1f5f9;
}
.so-pop-filter .so-select {
  flex: 0 1 11rem;
  min-width: 0;
}
.so-pop-body {
  flex: 1 1 auto;
  min-height: 12rem;
  overflow: auto;
  padding: 0 1.5rem;
}
.so-pop-more {
  padding: 0.5rem 0;
  font-size: 0.8125rem;
  color: #b45309;
}
.so-pop-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
}
.so-pop-msg {
  margin-right: auto;
  font-size: 0.8125rem;
  color: #b91c1c;
}
.so-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}
.so-table thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  height: 2rem;
  padding: 0 0.5rem;
  border-bottom: 1px solid #cbd5e1;
  background: #fff;
  color: #334155;
  font-weight: 700;
  text-align: left;
  white-space: nowrap;
}
.so-table tbody td {
  height: 2rem;
  padding: 0.125rem 0.5rem;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}
.so-table tbody tr {
  cursor: pointer;
}
.so-table tbody tr:hover {
  background: #f8fafc;
}
.so-row--off {
  color: #cbd5e1;
  cursor: default !important;
}
.so-col-check {
  width: 2rem;
  text-align: center !important;
}
.so-col-code {
  width: 5rem;
  color: #64748b;
  white-space: nowrap;
}
.so-col-sub {
  width: 9rem;
  color: #64748b;
}
.so-col-price {
  width: 5.5rem;
  text-align: right !important;
  white-space: nowrap;
}
.so-col-gname {
  width: 13rem;
}
.so-col-attr {
  width: 6rem;
  white-space: nowrap;
}
.so-col-menus {
  color: #475569;
  font-size: 0.8125rem;
}
.so-table-empty {
  height: 5rem !important;
  color: #94a3b8;
  text-align: center;
  cursor: default;
}
</style>
<style>
/* 저장 확인 창 문구의 줄바꿈 유지 (이 화면의 확인 창에만 붙는 클래스) */
.so-swal-pre {
  white-space: pre-line;
}
</style>
