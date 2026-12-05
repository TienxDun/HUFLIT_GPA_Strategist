export type MajorDoc = {
  name: string;
  code: string;
  url: string;
  downloadable: boolean;
};

export type ProgramGroup = {
  system: string;
  page: string;
  majors: MajorDoc[];
  extraLinks: MajorDoc[];
};

export type Cohort = {
  id: string;
  year: number;
  note: string;
  groups: ProgramGroup[];
};

/** Khóa K = năm nhập học - 1994 (K29 = 2023). Nguồn: portal.huflit.edu.vn/News/Type/1020 */
export const COHORTS: Cohort[] = [
  {
    "id": "K25",
    "year": 2019,
    "note": "",
    "groups": [
      {
        "system": "Chính quy",
        "page": "https://portal.huflit.edu.vn/News/Detail/3313",
        "majors": [
          {
            "name": "Công nghệ thông tin",
            "code": "7480201",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EfObb59xJnFBiY9bnPLmNOsB74OENwkBKWa-oN9K8Xkd3g?e=yfTWpS",
            "downloadable": true
          },
          {
            "name": "Đông Phương học",
            "code": "7310608",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/Ean_oDFeeGFFu7bwox4Wk2UB93lFTcwECELYngw2-Bp0Ug?e=5GdaiG",
            "downloadable": true
          },
          {
            "name": "Kế Toán",
            "code": "7340301",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EatJ85cJBupLhUoAY1SGt_sBYU-c9tJvsDfmiXBYBx-ncg?e=iFhxka",
            "downloadable": true
          },
          {
            "name": "Kinh doanh quốc tế",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EU9otXSgob5LrWhXZVrU8EcBP0CtnmT9ioQ5iE-P9CDcDw?e=DNJ43x",
            "downloadable": true
          },
          {
            "name": "Luật kinh tế",
            "code": "7380107",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/ESJtUvnbjWBOpPc3MbZxe2kBofvQe5koPY36kqrlib1PiQ?e=CIT6eP",
            "downloadable": true
          },
          {
            "name": "Ngôn ngữ Anh",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/ETsFvVtl_8pOsA-T98fyNsgB12_8vK7uRbgd52NHIzGPiQ?e=zdljHk",
            "downloadable": true
          },
          {
            "name": "Ngôn ngữ Trung Quốc",
            "code": "7220204",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/ER8wMEwEXDtOiTqQ0o2JUGEByneztX99DuJAXyhTe0UmmQ?e=Xh43Lr",
            "downloadable": true
          },
          {
            "name": "Quan hệ quốc tế",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EZLxGlbGl2dMlcyPuw_E4JYBwDuVoCoHampqp9PxaPe4xA?e=O0MfvQ",
            "downloadable": true
          },
          {
            "name": "Quản trị dịch vụ du lịch và lữ hành",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EbGZgWw303JHgrTpaaJ955QBKIZXlDrd8A1cx0mL_7s3_A?e=CQlvF8",
            "downloadable": false
          },
          {
            "name": "Quản trị khách sạn",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EU8fLU6GPIhJgxImjwTYRhABNQ-mmLxabsE0lp5amkbi3Q?e=26RAV3",
            "downloadable": false
          },
          {
            "name": "Quản trị kinh doanh",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EcbOm6YcgNlLpQ7GK--WW58BmZ63qz0a0Olw7chS2_kbMw?e=5Eu3RR",
            "downloadable": true
          },
          {
            "name": "Tài chính - Ngân hàng",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EVM0EdNxkmZCiZhsgJGoiZUBHiv1lbq1Dto5vm8ofdNjNQ?e=CoXoPc",
            "downloadable": false
          }
        ],
        "extraLinks": []
      }
    ]
  },
  {
    "id": "K26",
    "year": 2020,
    "note": "Portal hiện chỉ công bố 2 ngành cho khóa này.",
    "groups": [
      {
        "system": "Chính quy",
        "page": "https://portal.huflit.edu.vn/News/Detail/3459",
        "majors": [
          {
            "name": "Quản trị dịch vụ du lịch và lữ hành",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EZ0pt27Ir-pDqW83P1RQUIUBqAjs8xvuBXeTXqyqQVVp0w?e=qq9jhD",
            "downloadable": false
          },
          {
            "name": "Quản trị khách sạn",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EWP4IkBsiilFlqGMNYRolPABaghKKa1vYARcxCrtEcKFnA?e=s8wC7u",
            "downloadable": false
          }
        ],
        "extraLinks": []
      }
    ]
  },
  {
    "id": "K27",
    "year": 2021,
    "note": "",
    "groups": [
      {
        "system": "Chính quy",
        "page": "https://portal.huflit.edu.vn/News/Detail/3311",
        "majors": [
          {
            "name": "Công nghệ thông tin",
            "code": "7480201",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EVGEho2eL3JLny0e_YnXK8UBOp9RjUfjzbrspTwFMHxEkg?e=shVhFF",
            "downloadable": true
          },
          {
            "name": "Đông Phương học",
            "code": "7310608",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EVRB3fidQgRGvzHlgC6-XUAB_8edNUTB73mPPq9PXZJcIg?e=VEfzYe",
            "downloadable": true
          },
          {
            "name": "Kế Toán",
            "code": "7340301",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/ETLIusd-G-pDs0CNtn-S4B8B5xgSPePhIsoCiouoGiZLRQ?e=vwEIEe",
            "downloadable": true
          },
          {
            "name": "Kinh doanh quốc tế",
            "code": "7340120",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EaJ3L_-Ewl1PhZl9ikIDX9cBOKgasbtPvGEfl_9ci-gs1Q?e=2WbuxD",
            "downloadable": true
          },
          {
            "name": "Luật kinh tế",
            "code": "7380107",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EXkMbY9d-29FmjirvtefTRoBqhYgQQ7Bk7KzPdgkulYLzg?e=xchNCc",
            "downloadable": true
          },
          {
            "name": "Ngôn ngữ Anh",
            "code": "7220201",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EeNOdyDDqSFMssYaZAXDR-wB05vhBt2NnkHMpWdG6t01hA?e=M8fiWy",
            "downloadable": true
          },
          {
            "name": "Ngôn ngữ Trung Quốc",
            "code": "7220204",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/ERMHgLqwC7pBlhyUcT9zSjUBRKGL_9M5eCNeYdD9nWYQyg?e=N2nGiD",
            "downloadable": true
          },
          {
            "name": "Quan hệ quốc tế",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EcmXQivf4pBLvSsMTNcu9UIBgKLu0xEUZMrGvGXQ1wzK9w?e=y8MBr8",
            "downloadable": false
          },
          {
            "name": "Quản trị dịch vụ du lịch và lữ hành",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/Eba6jQqqFMdMiFyT9XVhUroBrDosagGK2j2o0dKVDgER3A?e=D8FykJ",
            "downloadable": false
          },
          {
            "name": "Quản trị khách sạn",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EbCZJPmM59ZPnfJBFRIpICYBduLb4QreEjreVRz3nrtO-Q?e=RYf68f",
            "downloadable": false
          },
          {
            "name": "Quản trị kinh doanh",
            "code": "7340101",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EUi8fNZxXeJNm3uC9wvueSIBm7p4NVxfi0EC-dbbYFZ7Xg?e=qxqq8i",
            "downloadable": true
          },
          {
            "name": "Tài chính - Ngân hàng",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EQc4AsgWnMFNtuwWfElLIZMBPiQ0FYjkIJGfgeTcQdXuCw?e=rkmJPO",
            "downloadable": false
          }
        ],
        "extraLinks": []
      }
    ]
  },
  {
    "id": "K28",
    "year": 2022,
    "note": "Portal hiện chỉ công bố 1 ngành cho khóa này.",
    "groups": [
      {
        "system": "Chính quy",
        "page": "https://portal.huflit.edu.vn/News/Detail/3312",
        "majors": [
          {
            "name": "Luật",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/Ec8MRHCkW_1HhWZHEpjlQK8B5hPLyd7r_8WbrNClLjfFwg?e=WT6xtg",
            "downloadable": false
          }
        ],
        "extraLinks": []
      }
    ]
  },
  {
    "id": "K29",
    "year": 2023,
    "note": "",
    "groups": [
      {
        "system": "Chính quy",
        "page": "https://portal.huflit.edu.vn/News/Detail/3492",
        "majors": [
          {
            "name": "Công nghệ thông tin",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EU8ZLt4x9-NOtI-WvMf69KcB0IN4puGSFm6E2b__QzrlEg?e=UpKxim",
            "downloadable": false
          },
          {
            "name": "Quản trị khách sạn",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EYYzM4k65YxPrFvfwsGM-P0BSPdVOeIiel1QEtJCdAe6eQ?e=1sTRj3",
            "downloadable": false
          },
          {
            "name": "Quản trị dịch vụ du lịch và lữ hành",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EdCUF8XyFXxCuJ8yT1T33oUBDPXCbC2IafPwjTrVpSMswA?e=UzhNcO",
            "downloadable": false
          },
          {
            "name": "Đông Phương học",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EY2hNvpevbhAuMmOjMHDFxoBi9Hs5ruYYbQYAVU71z8mug?e=TqxWt4",
            "downloadable": false
          },
          {
            "name": "Kế Toán",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EeKq5xjtlClKi0rFe11V7mABI-bPx6nkkoBfM1DsbGBg4g?e=STp2rb",
            "downloadable": false
          },
          {
            "name": "Tài chính - Ngân hàng",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EV4-Xq_vRcpOjtrfBszoukoBrY7AWBIxx7GXHH0rabGyuA?e=lZoeyb",
            "downloadable": false
          },
          {
            "name": "Luật kinh tế",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EYoFz14SMMtOo3-t7VUJ3OYB73joWZm9pDfqZMv0MaM98g?e=KyTrNw",
            "downloadable": false
          },
          {
            "name": "Ngôn ngữ Anh",
            "code": "7220201",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/ESMwTfndq2xLqqQcB4BU4ygBCTz6il6t46QhRXThKSWXgg?e=7jda3j",
            "downloadable": true
          },
          {
            "name": "Ngôn ngữ Trung Quốc",
            "code": "7220204",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EUydwgzOsBdOjYov1GW96oUBA7AYZOWvuaMm853QSoMpJQ?e=OGyqKx",
            "downloadable": true
          },
          {
            "name": "Quan hệ quốc tế",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EVYkkDl_3M5Mujlgqcu1rCEBzt6Qdwxm7U3D3lp4gKXkeA?e=RBJOLn",
            "downloadable": false
          },
          {
            "name": "Quản trị kinh doanh",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EYbau0jgNmlAmNGG1__T6bEB0nw_wZpXuYvVGmGAyty0zQ?e=hPHBXq",
            "downloadable": false
          },
          {
            "name": "Kinh doanh quốc tế",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EY_506mkIhhEhORcogOlPDkBolDWU3aajkn8AbTHWPborg?e=Q10c4t",
            "downloadable": false
          },
          {
            "name": "Thương mại điện tử",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EYslfMbqBcxHswaSY73RknIBMyVVwBUTq7H0y-9bYozhXA?e=7Gepa0",
            "downloadable": false
          },
          {
            "name": "Logistics và Quản lý chuỗi cung ứng",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EUrjb1au7hpGuPXaSltOpVMBRfoLfa3ggemrJJBsLOMrgA?e=wO5qjd",
            "downloadable": false
          },
          {
            "name": "Ngôn ngữ Hàn Quốc",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EXODbyCUReZFmbpHY8PWoPcBnHoekTaJ1E7CTJo3Isbnrw?e=0UJdHU",
            "downloadable": false
          },
          {
            "name": "Kiểm toán",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/Ea5UbioQZQpOlN5XxGIFzegBwwlfdqOketav6P7pTbW_1g?e=tFxqZ8",
            "downloadable": false
          },
          {
            "name": "Quan hệ công chúng",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EdKS1XC-2LtJo2oNiJnXpeEBvgs-fKADM7_FvHGFIvM68w?e=zdMOEy",
            "downloadable": false
          }
        ],
        "extraLinks": []
      }
    ]
  },
  {
    "id": "K30",
    "year": 2024,
    "note": "Portal hiện chỉ công bố 2 ngành cho khóa này.",
    "groups": [
      {
        "system": "Chính quy",
        "page": "https://portal.huflit.edu.vn/News/Detail/3522",
        "majors": [
          {
            "name": "Ngôn ngữ Nhật",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EUCnU_xb6-REo6zxpRveuGQBSHjgA31o6CNOk7VNjdH6eA?e=AmVitS",
            "downloadable": false
          },
          {
            "name": "Trí tuệ nhân tạo",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/EaprTLsIyCRMsws1pNEWRjsB9-MyFd2cCxjzGebRfLvApw?e=fe4Gkt",
            "downloadable": false
          }
        ],
        "extraLinks": []
      }
    ]
  },
  {
    "id": "K31",
    "year": 2025,
    "note": "",
    "groups": [
      {
        "system": "Hệ từ xa",
        "page": "https://portal.huflit.edu.vn/News/Detail/3796",
        "majors": [
          {
            "name": "Ngôn ngữ Anh",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQCL40hAlKjxTJ5ZH4k3t6fNAS1viJnzs3w6LYPd7MZjeRE?e=ZsGgpl",
            "downloadable": false
          }
        ],
        "extraLinks": []
      },
      {
        "system": "Chính quy",
        "page": "https://portal.huflit.edu.vn/News/Detail/3721",
        "majors": [
          {
            "name": "Công nghệ thông tin",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQAtkRNVNZmTT6Yw-oHviF-mAR57lxJymeINu19EHeHeVY8?e=aCnkng",
            "downloadable": false
          },
          {
            "name": "Thương mại điện tử",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQD3QoLyi0DmSLo60NRNWjhvAcf_guGMCaeIc2fO0YPI_JY",
            "downloadable": false
          },
          {
            "name": "Quản trị DV Du lịch và Lữ hành",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQDq2f4yd5gtSLXBhdduILHqAYJUN-wBCPIjfHQQa9g0uI0",
            "downloadable": false
          },
          {
            "name": "Quản trị Khách sạn",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQABPkdrK5cJSYcMDIU6A7G6AVrQbgzaPu6q8kl15bssN0c",
            "downloadable": false
          },
          {
            "name": "Đông Phương học",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQBcEwsX11tzSZOqjYHg5saBAYvLDR989ZBTMYOF34EJ_Jc",
            "downloadable": false
          },
          {
            "name": "Ngôn ngữ Hàn Quốc",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQDHEmRMtEbiTY3xrMsLZLj_AZtkyqYNZDHPKE8FNNHxmTA",
            "downloadable": false
          },
          {
            "name": "Ngôn ngữ Nhật",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQC5Pu6D1uIPQZkhFVEduw0cAZJU4oAJfUdKDiHHM-ehqf4",
            "downloadable": false
          },
          {
            "name": "Luật",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQDevLWYlXzzSKyIlsbpQqaCAaXYcwDZmyM_puFlBdh6bjY",
            "downloadable": false
          },
          {
            "name": "Luật Kinh tế",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQAc9LVQCXbCRYocqdkCGtIPAaON6MrBaoXi_trUIG39j_I",
            "downloadable": false
          },
          {
            "name": "Ngôn ngữ Anh",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQDTmeOD1eiBTYmswc86tVJnAa02LmcOT8z40cM0yIXkhDc",
            "downloadable": false
          },
          {
            "name": "Ngôn ngữ Trung Quốc",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQC9Q0JtbWn1SIYea0ZAQy6bAfRiau2ZaoM65onxA7JhLJU",
            "downloadable": false
          },
          {
            "name": "Quan hệ công chúng",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQCZfkFOC0xYQ7deF9dEpyM0ATQCyeDC2QJFOm4qAudnw48",
            "downloadable": false
          },
          {
            "name": "Quan hệ quốc tế",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQBhMwtZgXJXSIRpu8a4FbtiAePOGTOA5KxdxBuhl-xEZIM",
            "downloadable": false
          },
          {
            "name": "Kinh doanh quốc tế",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQDOqJUexAi6SL9D8zZ4lpDcAZQMzn9AtcVQb3iCXI_ZcaA",
            "downloadable": false
          },
          {
            "name": "Logistics và Quản lý chuỗi cung ứng",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQBmceF9KoLFRKjcCJVNkuJfAUq4qQso_6mBHm8YKtH841E",
            "downloadable": false
          },
          {
            "name": "Quản trị kinh doanh",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQDSQEvsPjFeRLOLqeD0vtw5AZLHo9mm5AD2TNRcHtcNIic",
            "downloadable": false
          },
          {
            "name": "Marketing",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQBGHRnFV0DtQJZfEm6869WCARGOeqJ0XcuLtIAfKQhDxpI",
            "downloadable": false
          },
          {
            "name": "Kế toán",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQAMXcVY8sepRrLDf5699GHXAdnbO1mf1iiCmcUveo7PsSQ",
            "downloadable": false
          },
          {
            "name": "Kiểm toán",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQD9w9ubY2y6So8mwwoaN0mMAXiiaIr44MGJqj3XOmXUyiA",
            "downloadable": false
          },
          {
            "name": "Tài chính Ngân hàng",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQA8LWjJ63l_Taie3tyDzSigAVDGitaNzHohN01WcoUQOjA",
            "downloadable": false
          },
          {
            "name": "Truyền thông đa phương tiện",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQAOsZUfWB8HQK6It4zEUikiASkrgt5CXMzYWGmnKb7SY0A",
            "downloadable": false
          },
          {
            "name": "Trí tuệ nhân tạo",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQAmBZl3BszKTKXrLVmxvQUiATVmT3Pj8lqwt7KIMFVB4YU?e=wju7TA",
            "downloadable": false
          },
          {
            "name": "Kỹ thuật phần mềm",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:b:/g/personal/dt_huflit_edu_vn/IQCSDjNeDpOCRaLC2WrBwILZAVAHcubBx1Ci8MgcQ4ziBXc",
            "downloadable": false
          }
        ],
        "extraLinks": [
          {
            "name": "Phụ lục: Danh mục HP tự chọn tự do",
            "code": "",
            "url": "https://hufliteduvn-my.sharepoint.com/:x:/g/personal/dt_huflit_edu_vn/IQCiO0JrRTKOQ7prCY8j09XHAeuoivI8n5No-gNTEtm2rrQ",
            "downloadable": false
          }
        ]
      }
    ]
  }
];

export const DEFAULT_COHORT_ID = "K29";

export const getCohort = (id: string | null | undefined) =>
  COHORTS.find((cohort) => cohort.id === id) ?? null;

export const countMajors = (cohort: Cohort) =>
  cohort.groups.reduce((total, group) => total + group.majors.length, 0);
