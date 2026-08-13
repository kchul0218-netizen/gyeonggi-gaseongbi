import type { RegionName } from "@/types/region";

/** 지역별 대표 실사 썸네일 (Wikimedia Commons, CC 라이선스) */
export const REGION_PHOTOS: Record<RegionName, string> = {
  수원:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Hwaseong_Fortress_01.jpg/960px-Hwaseong_Fortress_01.jpg",
  평택:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Port_of_Pyeongtaek-Dangjin_%28South_Korea%29_%ED%8F%89%ED%83%9D%EB%8B%B9%EC%A7%84%ED%95%AD.jpg/960px-Port_of_Pyeongtaek-Dangjin_%28South_Korea%29_%ED%8F%89%ED%83%9D%EB%8B%B9%EC%A7%84%ED%95%AD.jpg",
  가평: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Namiseom_1.jpg",
  용인:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Korean_Folk_Village.jpg/960px-Korean_Folk_Village.jpg",
  양평:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Yangpyeong_Dumulmeori_2019-11-11.jpg/960px-Yangpyeong_Dumulmeori_2019-11-11.jpg",
  파주:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Heyri_Artvalley_01_%2831713169650%29.jpg/960px-Heyri_Artvalley_01_%2831713169650%29.jpg",
  포천:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Art_Valley_In_Korea_%2865750913%29.jpeg/960px-Art_Valley_In_Korea_%2865750913%29.jpeg",
  고양:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Goyang_Lake_Park.jpg/960px-Goyang_Lake_Park.jpg",
  화성:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Gungpyeong_Port.jpg/960px-Gungpyeong_Port.jpg",
  남양주:
    "https://upload.wikimedia.org/wikipedia/commons/c/c3/%EB%B3%84%EB%82%B4%EC%9D%80%ED%95%98%EC%88%98%EB%AC%BC%EA%B8%B8%EA%B3%B5%EC%9B%901.jpg",
  안양:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Gwanak_Station.jpg/960px-Gwanak_Station.jpg",
  광주:
    "https://upload.wikimedia.org/wikipedia/commons/e/e0/Korea-Namhansanseong-10.jpg",
};

export const REGION_PHOTO_FALLBACK = REGION_PHOTOS.수원;
