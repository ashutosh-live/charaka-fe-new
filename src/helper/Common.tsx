import _ from 'lodash';
import React, { useEffect, useState } from 'react';
import * as Images from '../assets/images';
import { convertError } from '../utils';
import { CharakaSettingsPayload, ITestResults, PlantImageInterface, SearchReplacementListInterface } from '../slices';
import imageCompression from 'browser-image-compression';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

type MessageType = 'error' | 'success' | 'info' | 'primary' | 'warning';
type ErrorDivType = {
  message: string;
  className?: string;
  type: MessageType;
};

export const MessageAlertDiv = ({ message, type, className }: ErrorDivType) => {
  if (!message) return <></>;
  let typeConvert;
  switch (type) {
    case 'error': {
      typeConvert = 'danger';
      break;
    }
    default: {
      typeConvert = type;
      break;
    }
  }

  return (
    <p className={`mt-1 ms-3 text-${typeConvert} ${className ?? ''}`}>
      {convertError(message)}
    </p>
  );
};

type LoadingButtonType = {
  loading: boolean;
  type?: 'opacity0' | 'invisible';
};

export const LoaderButtonIcon = ({ loading, type }: LoadingButtonType) => {
  if (type && type === 'opacity0') {
    return (
      <i
        className={`fa fa-refresh fa-spin ms-2 ${loading ? '' : 'opacity-0'}`}
      />
    );
  } else {
    if (!loading) return <></>;
    return <i className={`fa fa-refresh fa-spin ms-2`} />;
  }
};

export const S3ProductImage = (props: any) => {
  let { image, productId, src, ...propsData } = props;
  if (image && image.photo_path) {
    if (
      image.photo_path.includes('https://') ||
      image.photo_path.includes('http://')
    ) {
      src = image.photo_path;
    } else {
      src = `${process.env.S3_BASE_URL}/products/images/${image.user_product_id}/${image.photo_path}`;
    }
  } else if (productId) {
    src = `${process.env.S3_BASE_URL}/products/images/${productId}/${src}`;
  }
  return <ProductImage {...propsData} src={src} component={'product'} />;
};

export const S3ReplacementImage = (props: any) => {
  let { image, replacementId, src, ...propsData } = props;
  if (image && image.file) {
    if (image.file.includes('https://') || image.file.includes('http://')) {
      src = image.file;
    } else {
      src = `${process.env.S3_BASE_URL}/productReplacementLog/files/${image.user_product_replacement_log_id}/${image.file}`;
    }
  } else if (replacementId) {
    src = `${process.env.S3_BASE_URL}/products/images/${replacementId}/${src}`;
  }
  return (
    <ReplacementImage
      {...propsData}
      src={src}
      component={'replacement_image'}
    />
  );
};
export const S3ReplacementGroupImage = (props: any) => {
  let { image, replacementGroupId, src, ...propsData } = props;
  if (image && image.file) {
    if (image.file.includes('https://') || image.file.includes('http://')) {
      src = image.file;
    } else {
      src = `${process.env.S3_BASE_URL}/productReplacementGroupLog/files/${image.user_product_replacement_group_log_id}/${image.file}`;
    }
  } else if (replacementGroupId) {
    src = `${process.env.S3_BASE_URL}/products/images/${replacementGroupId}/${src}`;
  }
  return (
    <ReplacementImage
      {...propsData}
      src={src}
      component={'replacement_image'}
    />
  );
};

// export const S3ProductFormulationImage = (props: any) => {
//   let { image, productFormulationId, src, ...propsData } = props;
//   if (image && image.file) {
//     if (image.file.includes('https://') || image.file.includes('http://')) {
//       src = image.file;
//     } else {
//       src = `${process.env.S3_BASE_URL}/productFormulationLog/files/${image.user_product_formulation_log_id}/${image.file}`;
//     }
//   } else if (productFormulationId) {
//     src = `${process.env.S3_BASE_URL}/products/images/${productFormulationId}/${src}`;
//   }
//   return (
//     <ReplacementImage
//       {...propsData}
//       src={src}
//       component={'replacement_image'}
//     />
//   );
// };

export const S3ProductFormulationImage = (props: any) => {
  const { image, productFormulationId, src: initialSrc, ...propsData } = props;
  const [src, setSrc] = useState(initialSrc); // State to hold the final src including base64


  useEffect(() => {
    // Function to convert image URL to base64
    const imageUrlToBase64 = async (url: string) => {
      try {
        // Fetch the image blob
        const response = await fetch ('http://localhost:8080/f263250e59ac1cd03f0e.png');
        const blob = await response.blob();

        // Create a FileReader
        const reader = new FileReader();

        // Convert the blob to base64
        reader.readAsDataURL(blob);

        // Return a promise that resolves with the base64 data
        return new Promise<string>((resolve, reject) => {
          reader.onloadend = () => {
            const base64String = reader.result as string; // base64-encoded image data
            resolve(base64String);
          };
          reader.onerror = reject;
        });
      } catch (error) {
        console.error('Error converting image to base64:', error);
        throw error;
      }
    };

    // Determine which src to convert to base64
    let imageUrl = '';
    if (image && image.file) {
      if (image.file.includes('https://') || image.file.includes('http://')) {
        imageUrl = image.file;
        setSrc(imageUrl)
      } else {
        imageUrl = `${process.env.S3_BASE_URL}/productFormulationLog/files/${image.user_product_formulation_log_id}/${image.file}`;
        if (imageUrl) {
          imageUrlToBase64(imageUrl)
            .then(base64String => {
              setSrc(base64String);
            })
            .catch(error => {
              setSrc(imageUrl)
              console.error('Error converting image to base64:', error,imageUrl);
            });
        }
      }
    } else if (productFormulationId) {
      imageUrl = `${process.env.S3_BASE_URL}/products/images/${productFormulationId}/${initialSrc}`;
    }
 

  }, [image, productFormulationId, initialSrc]);

  return (
    <ReplacementImage
      {...propsData}
      src={src}
      component={'replacement_image'}
    />
  );
};

export const S3UserImage = (props: any) => {
  let { user, src, ...propsData } = props;
  if (user) {
    src = `${process.env.S3_BASE_URL}/users/images/${user.id}/${user.profileImage}`;
  }
  return <UserImage {...propsData} src={src} component={'avatar'} />;
};

export const S3ChatAttachment = (props: any) => {
  let { chat, src, ...propsData } = props;
  if (chat) {
    src = `${process.env.S3_BASE_URL}/${chat.fileName}`;
  }
  return <UserImage {...propsData} src={src} component={'avatar'} />;
};

export const S3ChatRoomIcon = (props: any) => {
  let { chat, src, ...propsData } = props;
  if (chat) {
    src = `${process.env.S3_BASE_URL}/chats/rooms/${chat.chatRoomId}/${chat.chatRoomPic}`;
  }
  return <ChatRoomImage {...propsData} src={src} component={'avatar'} />;
};
const ChatRoomImage = (props: any) => {
  function addDefaultSrc(event: any) {
    event.target.src = Images.GroupChatIcon;
  }
  return <img {...props} onError={addDefaultSrc} />;
};

export const S3PlantImage = (props: any) => {
  let { image, plant_id, src, ...propsData } = props;
  if (image && image.file_path) {
    if (
      image.file_path.includes('https://') ||
      image.file_path.includes('http://')
    ) {
      src = image.file_path;
    } else {
      src = `${process.env.S3_BASE_URL}/plants/images/${image.plant_id}/${image.file_path}`;
    }
  } else if (plant_id) {
    src = `${process.env.S3_BASE_URL}/plants/images/${plant_id}/${src}`;
  }
  return <PlantImage {...propsData} src={src} component={'plants'} />;
};

const ProductImage = (props: any) => {
  function addDefaultSrc(event: any) {
    event.target.src = Images.DefaultProduct;
  }
  return <img {...props} onError={addDefaultSrc} />;
};

export const ReplacementImage = (props: any) => {
  function addDefaultSrc(event: any) {
    event.target.src = Images.ImageFile;
  }
  return <img {...props} onError={addDefaultSrc} />;
};

export const ReplacementGroupImage = (props: any) => {
  function addDefaultSrc(event: any) {
    event.target.src = Images.ImageFile;
  }
  return <img {...props} onError={addDefaultSrc} />;
};

export const ProductFormulationImage = (props: any) => {
  function addDefaultSrc(event: any) {
    event.target.src = Images.ImageFile;
  }
  return <img {...props} onError={addDefaultSrc} />;
};

export const PlantImage = (props: any) => {
  function addDefaultSrc(event: any) {
    event.target.src = Images.DefaultPlant;
  }
  return <img {...props} onError={addDefaultSrc} />;
};

export const AdditiveImage = (props: any) => {
  function addDefaultSrc(event: any) {
    event.target.src = Images.DefaultAdditive;
  }
  return <img {...props} onError={addDefaultSrc} />;
};

const UserImage = (props: any) => {
  function addDefaultSrc(event: any) {
    event.target.src = Images.DefaultAvatar;
  }
  return <img {...props} onError={addDefaultSrc} />;
};

export const ImageWithUrl = (props: any) => {
  function addDefaultSrc(event: any) {
    event.target.src = Images.NotFoundImage;
  }
  return <img {...props} onError={addDefaultSrc} />;
};

export const Base64Image = (props: any) => {
  const [imageSrc, setImageSrc] = useState<any>(null);
  useEffect(() => {
    async function convertImage() {
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
      };
      try {
        const compressedFile = await imageCompression(props.src, options);
        setImageSrc(URL.createObjectURL(compressedFile));
      } catch (error) {
        setImageSrc(URL.createObjectURL(props.src));
      }
    }

    if (props.src) {
      convertImage();
    } else {
      setImageSrc('');
    }
  }, [props.src]);
  return <img {...props} src={imageSrc} />;
};

interface LoaderProps {
  loading: boolean;
  className?: string;
}

export const Loader = ({ loading, className }: LoaderProps) => {
  if (loading) {
    return (
      <div className={`loading-overlay ${className ?? ''}`}>
        <img src={Images.SpinSvg} />
      </div>
    );
  }
  return null;
};

export function Camelize(name: string) {
  if (typeof name === 'string') {
    const names = name.split(' ');
    return _.map(names, (nameValue) => {
      return (' ' + nameValue)
        .toLowerCase()
        .replace(/[^a-zA-Z0-9]+(.)/g, function (match, chr) {
          return chr.toUpperCase();
        });
    }).join(' ');
  }
  return '';
}

export function dataUrlToFile(dataUrl: any, filename: string) {
  var arr = dataUrl.split(','),
    mime = arr[0].match(/:(.*?);/)[1],
    bstr = atob(arr[1]),
    n = bstr.length,
    u8arr = new Uint8Array(n);

  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}
interface LabSample {
  sample_name: string;
  sample_no: string;
}

interface LabSampleInfo {
  lab_sample_id: number;
  status?: number;
  labSamples: LabSample[]; 
}

interface ReplacementDataInterface {
  plantImage: any;
  plantName: string;
  plantForm: string;
  functionalities: string;
  extractionId: number;
  plantParts: string;
  additives_plant_replacement_id: number;
  user_product_additive_replacement_id: number;
  replacement_log_id: null | number;
  additive_name?: string;
  extractionSample?:LabSampleInfo[] | null
}

export const FilterReplacementListData = (
  replacementData: SearchReplacementListInterface[]
) => {
  const data: ReplacementDataInterface[] = [];
  if (replacementData && replacementData.length > 0) {
    _.map(
      replacementData,
      (searchReplacementData: SearchReplacementListInterface) => {
        const {
          additives_plant_replacement,
          user_product_additive_replacement_id,
          productReplacementLog,
        } = searchReplacementData;

        const plantExtractions: any =
          additives_plant_replacement &&
          additives_plant_replacement.plantExtractions;
        const plantFunctionality: any =
          additives_plant_replacement &&
          additives_plant_replacement.plantFunctionality;

        let extractionData: ReplacementDataInterface = {
          plantImage: null,
          plantName: 'N/A',
          plantForm: 'N/A',
          functionalities: 'N/A',
          extractionId: 0,
          plantParts: 'N/A',
          user_product_additive_replacement_id:
            user_product_additive_replacement_id,
          replacement_log_id: null,
          additives_plant_replacement_id: 0,
        };

        if (productReplacementLog && productReplacementLog.id) {
          extractionData = {
            ...extractionData,
            replacement_log_id: productReplacementLog.id,
          };
        }

        if (plantFunctionality) {
          const { functionality } = plantFunctionality;
          if (functionality && functionality.functionality_name) {
            extractionData = {
              ...extractionData,
              functionalities: functionality.functionality_name,
            };
          }
        }

        if (plantExtractions) {
          const { plant, plantForms, plantParts ,extractionSample} = plantExtractions;

          if (plant) {
            const plantImages = plant?.plantImages;
            const image =
              plantImages &&
              (plantImages.find(
                (image: PlantImageInterface) => image.default
              ) ??
                plantImages[0]);
            extractionData = {
              ...extractionData,
              plantName: plant.plant_name,
              plantImage: image,
            };
          }
          if (plantForms) {
            extractionData = { ...extractionData, plantForm: plantForms.name };
          }
          if(extractionSample && extractionSample.length)
          {
            extractionData = {...extractionData ,extractionSample:extractionSample}
          }

          if (plantParts) {
            extractionData = {
              ...extractionData,
              plantParts: plantParts.plants_part_name,
            };
          }
          if (searchReplacementData.additives_plant_replacement_id) {
            extractionData = {
              ...extractionData,
              additives_plant_replacement_id:
                searchReplacementData.additives_plant_replacement_id,
            };
          }
          if (searchReplacementData.additives_plant_replacement.additive_name) {
            extractionData = {
              ...extractionData,
              additive_name:
                searchReplacementData.additives_plant_replacement.additive_name,
            };
          }

          data.push(extractionData);
        }
      }
    );
  }

  return data;
};

export const FilterPlantBasedIngredients = (replacementData: any[]) => {
  return  replacementData.filter((obj:any)=>{
          return obj && obj?.plant_extraction_id
         }).map((item: any) => {
          const{ plants_extraction }= item
    if (item.plant_extraction_id) {
      return {
        value: item.id,
        label: item.additive_name,
        additive_id: item.additive_id,
        plant_extraction_id: item.plant_extraction_id,
        extractionSample:plants_extraction.extractionSample
      };
    } 
  });
};

export const EditorTagsCheck = (commentState: string) => {
  let comment = commentState;
  comment = comment.replace(/\n/g, '');
  comment = comment.split('<br>').join('');
  comment = comment.split('&nbsp;').join('');
  comment = comment.replace(/ style="[^"]*"/g, '');
  comment = comment.split('<p></p>').join('');
  comment = comment.split('<div></div>').join('');
  comment = comment.split('<pre></pre>').join('');
  comment = comment.split('<div></div>').join('');
  comment = comment.split('<h1></h1>').join('');
  comment = comment.split('<h2></h2>').join('');
  comment = comment.split('<h3></h3>').join('');
  comment = comment.split('<h4></h4>').join('');
  comment = comment.split('<h5></h5>').join('');
  comment = comment.split('<h6></h6>').join('');
  return comment;
};

export const EditorConfig = {
  height: 250,
  menubar: false,
  branding: false,
  setup: (editor: any) => {
    editor.on('focus', function () {
      const element = editor.getContainer();
      if (element) {
        element.style.borderColor = '#eee';
      }
    });
    editor.on('blur', function () {
      const element = editor.getContainer();
      if (element) {
        element.style.borderColor = 'red';
      }
    });
  },
};

export function matchWords(subject: any, words: any) {
  var regexMetachars = /[(){[*+?.\\^$|]/g;

  for (var i = 0; i < words.length; i++) {
      words[i] = words[i].replace(regexMetachars, "\\$&");
  }

  var regex = new RegExp("\\b(?:" + words.join("|") + ")\\b", "gi");

  return subject.match(regex) || [];
}

export const DecodeEntities = (function() {
  const element = document.createElement('div');
  function decodeHTMLEntities (str:any) {
    if(str && typeof str === 'string') {    
      str = str.replace(/<script[^>]*>([\S\s]*?)<\/script>/gmi, '');
      str = str.replace(/<\/?\w(?:[^"'>]|"[^"]*"|'[^']*')*>/gmi, '');
      element.innerHTML = str;
      str = element.textContent;
      element.textContent = '';
    }
    return str;
  }
  return decodeHTMLEntities;
})();

export const functionalityRangeParams = {
  viscosity : {
   thickener : [40, 400],
   bulkingAgent : [1.57, 2]
  },
  ph : {
    Emulsi_Stab_Anti_Sweet : [3.5, 7],
    Acidity_Regulator : [4.5, 6.5]
  },
  freezingPoint:{
    Emulsi_Stab_Anti__Acid_Thickener_Bulk : [-25,-40]
  },
  hlb : {
    Emul : [8,18]
  },
  zetaPotential : {
    Emul : [-12,-50]
  },
  whc : {
    Stab_Thic : [35,1024],
    Bulk_agent : [0,495]
  },
  ohc : {
    Thickener : [114,214.66]
  },
  emulsionCapacity :{
    Emulsifier : [40,70]
  },
  emulsionStability : {
    Emul_Stab : [40,90]
  },
  antioxidantActivity : {
    Antioxidant : [10.6,60]
  },
  relativeSweetness : {
    Sweetener : [16,173]
  },
  glycemixIndex : {
    Sweetener : [1,69]
  }
}

export const fetchProjectSettings = (arr: CharakaSettingsPayload[]) => {
  if (arr.length) {
    const checkGlobalFlag: boolean = arr.filter((obj) => obj.flag_name == 'additivePlantReplacementTagging' && obj.flag_value == 1).length > 0;
    if(checkGlobalFlag){
      return true;
    }
    return false;
  } else {
    return false;
  }
};

export const calculateChartPercentage = (data: ITestResults[]): number[] => {
  const totalCount = data.length;

  // Count occurrences of each selected_formulation_id
  const countByFormulation: Record<number, number> = data.reduce(
    (acc: Record<number, number>, feedback: ITestResults) => {
      const { selected_formulation_id } = feedback;
      acc[selected_formulation_id] = (acc[selected_formulation_id] || 0) + 1;
      return acc;
    },
    {}
  );

  // Calculate percentage for each selected_formulation_id
  // const percentages = Object.entries(countByFormulation).reduce((acc, [formulationId, count]) => {
  //   const percentage = (count / totalCount) * 100;
  //   acc[formulationId] = percentage.toFixed(2) + '%';
  //   return acc;
  // }, {});

  // Calculate percentage for each selected_formulation_id
  const percentages = Object.values(countByFormulation).map(
    (count) => parseFloat(((count / totalCount) * 100).toFixed(2))
  );

  return percentages;
};

export const calculateMinimumCorrectJudgment = (n: number): number => {
  const z = 1.96;
  const result = (0.4717) * z * Math.sqrt(n) + ((2 * n + 3) / 6);
  return Number(result.toFixed(2));
};

export async function generatePDF(divs: any, margin = 5) {
  const pdf = new jsPDF('p', 'px', 'a4', true);
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  for (let i = 0; i < divs.length; i++) {
      const canvas = await html2canvas(divs[i], { scale: 1,allowTaint : true, useCORS : true });
      const imgData = canvas.toDataURL('image/jpeg');
      const imageWidth = pageWidth - 2 * margin;
      const aspectRatio = canvas.width / canvas.height;
      const imageHeight = imageWidth / aspectRatio;

      const xPosition = margin;
      const yPosition = margin;

      pdf.addImage(imgData, 'JPEG', xPosition, yPosition, imageWidth, imageHeight);

      if (i !== divs.length - 1) {
          pdf.addPage();
      }
  }
  return pdf.output('arraybuffer');
}
