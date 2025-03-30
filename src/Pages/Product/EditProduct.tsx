import React, { useEffect, useState } from 'react';
import Select, {
  MultipleSelect,
  ReactMultiSelectInterface,
  ReactSelectInterface,
} from '../../components/Select';
import _, { clone } from 'lodash';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import Switch from 'react-switch';
import {
  addProductImages,
  deleteProductImage,
  getProduct,
  getProductCategories,
  GetProductFormulations,
  GetPlantReplacementGroups,
  ProductWithAdditivesState,
  pushAlertMessage,
  SetProductDefaultImage,
  startAnimation,
  stopAnimation,
  updateProduct,
  UpdateProductInterface,
  UserProductPhotosInterface,
  UserProductDocumentsInterface,
  setProductTabMenu,
  setProductFormulationsTabMenu,
  DeleteProductDocument,
  AddProductDocuments,
} from '../../slices';
import * as Images from '../../assets/images';
import {
  Base64Image,
  DecodeEntities,
  decryptNumber,
  GetCategoryOption,
  GetFoodCategoryOption,
  LoaderButtonIcon,
  MessageAlertDiv,
  NavigateWithToaster,
  S3ProductImage,
  GetKpiListing
} from '../../helper';
import { Tooltip } from '@mui/material';
import { getFoodCategories } from '../../slices/foodCategory';
import {
  Users,
  createTeamMembers,
  deleteTeamMember,
  getProductTeamMembersByProductId,
  getTeamMemberRoles,
  getUsers,
  productTeamMemberLeadRoleId,
  updateTeamMember,
} from '../../slices/productTeamMembers';
import {
  createKPI,
  createSensoryKPI,
  deleteSensoryEvaluationKPI,
  getKPIByProductId,
  getProductKpi,
  getSensoryEvaluationKPIByProductId,
  productPrimaryKPIID,
  updateKPI,
  updateSensoryEvaluationKPI,
  getSensoryKpi,
  deleteProductKPI
} from '../../slices/productKpis';
import { FileUploader } from "react-drag-drop-files";
import { UploadedDocumentView, UploadedDocumentView_table } from './ProductFormulationLogs';
import { Folder } from './AddProduct';
import { productFolderStructure } from '../../utils/constant';
import moment from 'moment';
import ReactPaginate from 'react-paginate';
import { getProductVersion } from '../../slices/productVersion';

interface DefaultImageInterface {
  type: string;
  id: string | number | undefined;
}

interface productDataInterfaceType {
  product_name: string;
  product_group: string;
  product_category_id: string | number | undefined;
  food_category_id: string | number | undefined;
  product_description: string;
  existing_images: UserProductPhotosInterface[];
  image_files: File[];
  defaultImage: DefaultImageInterface;
  is_test: boolean;
  product_flavors?:string | number | undefined;
  product_varient?:string | number | undefined;

}

interface productStateType extends productDataInterfaceType {
  existingImagesDeletedIds: number[];
  image_files_error: string;
  document_url: string[];
  document_files: File[];
  existing_documents: any[];
  existing_document_deleted_ids: number[];
  document_files_error: string;
  product_name_error: string;
  product_category_id_error: string;
  product_group_error: string;
  food_category_id_error: string;
  product_description_error: string;
  loading: boolean;
  defaultImage: DefaultImageInterface;
  defaultImageId: undefined | number;
  product_team_lead_user_id: number;
  product_team_lead_user_id_error: string;
  product_team_lead_id: number;
  is_test: boolean;
  updateLoader:boolean;
  product_varient: any;
  product_varient_error: string;
  product_flavors : any
  product_flavors_error : string;
}

interface teamMemberStateType {
  roleId: number;
  userId: {
    label: any; id: number; value: number
  }[];
}
interface SensorykpiStateType {
  sensoryEvaluationKPI: string;
  description: object[];
  id: number;
  error: string;
}

interface KpiListing {
  kpiListingId: string | number | null;
  id?: number;
  kpiValue: string;
  isQuantify?: number | null;
  error?:string
}

interface kpiStateType {
  kpiLevel: string | number | null;
  kpiListingId: KpiListing[];
  kpiLevelError?: string;
  kpiValue?:string
}

interface userIdInterface{
  id:number;
  value:number;
  label:string;
}

interface teamMembersInterface{
  roleId:number;
  userId:userIdInterface[]
}
interface kpiListingInterface{
  label:string;
  value:number;
  id?:number
}
interface ProductKPIDetails {
  name: string;
  id: number;
  is_quantify: number;
}

interface ProductKPIVariant {
  variant_name: string;
  id: number;
}

interface ProductKPI {
  id: number;
  user_product_id: number;
  user_product_variant_id: number;
  user_product_kpi_lookup_id: number;
  kpi_level: number;
  kpi_value: string;
  created_at: string;
  created_by: any;
  updated_at: string;
  updated_by: any;
  productKPIDetails: ProductKPIDetails;
  productKPIVariant: ProductKPIVariant;
}

interface VariantKpiListing {
  variantKpiListingId: number | string |null;
  variantKpiValue: string;
  user_product_variant_id?: number;
  is_quantify?: number;
  id?: number;
  error?: string;
}

interface VariantKpiStateType {
  variantKpiLevel: number | string | null;
  id?: number;
  variantKpiListingId: VariantKpiListing[];
  variantKpiLevelError?: string;
}

interface VariantKpi {
  variantName: string;
  variantKpiState: VariantKpiStateType[];
}

interface UserProductKpiListing {
  productKpiListingId: number | string |null;
  productKpiValue: string;
  user_product_variant_id?: number | null;
  is_quantify?: number | null;
  id?: number;
  error?: string;
}

interface UserProductKpiStateType {
  productKpiLevel: number | string | null;
  id?: number;
  productKpiListingId: UserProductKpiListing[];
  productKpiLevelError?: string;
}


let distinctUntilChange = null;

export const variantKpiDataTransform = (data: ProductKPI[]): VariantKpi[] => {

  const transformedData: VariantKpi[] = [];
  let lookup_product_flavor_id:any = null;
  let lookup_product_category_id:any = null;
  let lookup_product_varient_id:any = null;
  let product_version_id:any = null
  data.forEach((item:any) => {
    const { user_product_version_id, productKPIVersion, kpi_value, kpi_level, productKPIDetails, id } = item;
    if(user_product_version_id){
      if(productKPIVersion){
        lookup_product_flavor_id  = productKPIVersion?.lookup_product_flavor_id;
        lookup_product_category_id = productKPIVersion?.lookup_product_category_id;
        lookup_product_varient_id = productKPIVersion?.lookup_product_varient_id;
        product_version_id = productKPIVersion?.id;

      }

      let variantEntry = transformedData && transformedData.length > 0 ? transformedData.find(entry => entry.lookup_product_flavor_id === lookup_product_flavor_id && entry?.lookup_product_category_id == lookup_product_category_id && entry?.lookup_product_varient_id == lookup_product_varient_id) : null;

      if (!variantEntry) {
        variantEntry = {
          lookup_product_flavor_id: lookup_product_flavor_id,
          lookup_product_flavor_id_error:null,
          lookup_product_category_id: lookup_product_category_id,
          lookup_product_category_id_error:null,
          lookup_product_varient_id: lookup_product_varient_id,
          lookup_product_varient_id_error:null,
          product_version_id: product_version_id,
          variantKpiState: [],
        };
        transformedData.push(variantEntry);
      }

      let kpiStateEntry = variantEntry && variantEntry.variantKpiState && variantEntry.variantKpiState.length > 0 ? variantEntry.variantKpiState.find(state => state.variantKpiLevel === kpi_level) : null;

      if (!kpiStateEntry) {
        kpiStateEntry = {
          variantKpiLevel: kpi_level,
          variantKpiListingId: [],
        };
        variantEntry?.variantKpiState.push(kpiStateEntry);
      }

      kpiStateEntry.variantKpiListingId.push({
        variantKpiListingId: item.user_product_kpi_lookup_id,
        variantKpiValue: kpi_value,
        id: id,
        user_product_version_id: user_product_version_id,
        is_quantify: productKPIDetails.is_quantify,
      });

    }
  });

  return transformedData;
};

export const userProductKpiDataTransform = (data: ProductKPI[]): UserProductKpiStateType[] => {
  const arr: Array<UserProductKpiStateType> = [];
  data.forEach((item:any) => {
    if(!item?.user_product_version_id) {
      const kpiIndex = arr.findIndex(
        (kpiItem) => kpiItem.productKpiLevel === item.kpi_level
      );
      const kpiListing = {
        productKpiListingId: item.user_product_kpi_lookup_id,
        id: item.id,
        productKpiValue: item.kpi_value,
        user_product_version_id: null,
        is_quantify: item.productKPIDetails.is_quantify,
      };
      if (kpiIndex === -1) {
        arr.push({
          productKpiLevel: item.kpi_level,
          productKpiListingId: [kpiListing],
          // kpiValue: item.kpi_value,
        });
      } else {
        arr[kpiIndex].productKpiListingId.push(kpiListing);
      }
    }
  });
  return arr;
}
export const EditProduct = () => {
  const authDetails = useAppSelector((state) => state.auth.userDetails);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const productId = +(params?.product_id || 0)
  let existingProductData = null as any;

  const [webLink, setWebLink] = useState('');
  const [webLinkFileName, setWebLinkFileName] = useState('');

  const [state, setState] = useState<productStateType>({
    image_files: [],
    defaultImageId: undefined,
    defaultImage: { type: 'existing', id: undefined },
    existing_images: [],
    existingImagesDeletedIds: [],
    image_files_error: '',
    document_url: [],
    document_files: [],
    existing_documents: [],
    existing_document_deleted_ids: [],
    document_files_error: '',
    product_name: '',
    product_name_error: '',
    product_group: '',
    product_group_error: '',
    product_category_id: '',
    product_category_id_error: '',
    food_category_id: '',
    food_category_id_error: '',
    product_description: '',
    product_description_error: '',
    loading: false,
    product_team_lead_user_id: 0,
    product_team_lead_user_id_error: '',
    product_team_lead_id: 0,
    is_test: false,
    updateLoader:false,
    product_varient: '',
    product_varient_error: '',
    product_flavors : '',
    product_flavors_error : '',
  });
  const [teamMembers, setTeamMembers] = useState<teamMemberStateType[]>([]);
  const [teamMemberError, setTeamMemberError] = useState('');
  const [kpis, setKPIs] = useState<VariantKpi[]>([]);
  const [productKpis, setProductKpis] = useState<UserProductKpiStateType[]>([]);
  const [sensoryKPI, setSensoryKPIs] = useState<kpiListingInterface[]>([]);
  const [companyIds ,setCompanyIds] = useState<Users[]>([]);
  const [currentFolder, setCurrentFolder] = useState<Folder | null>(null);
  const [currentSubFolder, setCurrentSubFolder] = useState<string | null>(null);
  const [varientsList, setVarientList] = useState<any>([]);
  const [flavorsList, setFlavorsList] = useState<any>([]);
  const [productVersions, setProductVersionsData] = useState<any>([]);
  const [productTeamCategoryList, setProductTeamCategoryList] = useState<any>([]);
  const [isEdit, setIsEdit] = useState<number|null>(null)

  const currentUser = useAppSelector((state) => state.auth.userDetails);
  const productData:any = useAppSelector((state) => state.product.product); 
  const productCategories = useAppSelector(
    (state) => state.productCategories.data
  );

  const foodCategories = useAppSelector((state) => state.foodCategories.data);
  const productCategoryOptions = GetCategoryOption(productCategories);
  const foodCategoryOptions = GetFoodCategoryOption(foodCategories);

  const teamMemberRoles = useAppSelector(
    (state) => state.productTeamMembers.roles
  );
  const productTeamMembers = useAppSelector(
    (state) => state.productTeamMembers.data
  );
  const productTeamMemberData = useAppSelector(
    (state) => state.productTeamMembers.teamMemberData
  );

  const kpiListing = useAppSelector((state) => state.productKpis.kpiListing);
  const productKPI = useAppSelector(
    (state) => state.productKpis.productKpiData
  );

  const productSensoryEvaluations = useAppSelector(
    (state) => state.productKpis.sensoryKPIData
  );
  const sensoryKpiLisitng = useAppSelector((state) => state.productKpis.sensoryKpiListing);
  const userCompanyId = useAppSelector(
    (state) => state?.auth?.userDetails);


  const [openCurrentFolder, setOpenCurrentFolder] = useState(false);

  // Number of items per page
  const itemsPerPage = 5; 

  const [currentPage, setCurrentPage] = useState(0);
  
  // Calculate the offset based on the current page and items per page
  const offset = currentPage * itemsPerPage;

  const displayedDocuments = [...state.document_files, ...state.existing_documents].slice(offset, offset + itemsPerPage);

  // Handle page change
  const handlePageChange = ({ selected }:any) => {
    setCurrentPage(selected);
  };

  const productVersionsData = useAppSelector((state) => state.productVersion);
  useEffect(()=>{
    if (productVersionsData?.data?.length){
      setProductVersionsData(productVersionsData?.data)
    }
  },[productVersionsData])

  useEffect(()=>{
    if (productData?.id){
      setState({...state , product_varient : productData?.product_versions?.lookup_product_varient_id , product_flavors : productData?.product_versions?.lookup_product_flavor_id})
    }
  }, [productData])

  useEffect(()=>{
    getProductTeamCategory(Number(state?.food_category_id))
      getProductVarients(Number(state?.food_category_id,state?.product_category_id))
      getProductFlavors(Number(state?.product_varient))
    
  }, [productVersions])

  useEffect(()=>{
    if(productTeamMembers && productTeamMembers.length)
    {
      if(userCompanyId && userCompanyId.companyId)
      {
        const findCompanyIduser:Users[] =[]
        productTeamMembers.forEach((el:any)=>{
          if(el.companyId == userCompanyId.companyId)
          {
            findCompanyIduser.push(el)
          }

        })
        setCompanyIds(findCompanyIduser)
      }else{
        setCompanyIds(productTeamMembers)
      }
    }
  },[productTeamMembers])

  const productTeamMembersOptions = GetCategoryOption(companyIds);
  const productTeamMemberRolesOptions = GetCategoryOption(teamMemberRoles);
  const productKPIListingOptions = GetCategoryOption(kpiListing);
  const kpiListingOptions = GetKpiListing(sensoryKpiLisitng)
  const [kpiError, setKpiError] = useState('');
  const [sensoryError , setSensoryError] = useState('')

  useEffect(() => {
    async function GetData() {
      await dispatch(startAnimation());
      await dispatch(getProductCategories());
      await dispatch(getFoodCategories());
      await dispatch(
        getProduct(productId, () => navigate('/', { replace: true }))
      );
      await dispatch(
        GetProductFormulations(productId,{}, () =>
          navigate('/', { replace: true })
        )
      );
      await dispatch(
        GetPlantReplacementGroups(productId, () =>
          navigate('/', { replace: true })
        )
      );
      await dispatch(getTeamMemberRoles());
      await dispatch(getUsers());
      await dispatch(getProductTeamMembersByProductId(productId));
      await dispatch(getKPIByProductId(productId));
      await dispatch(getProductKpi());
      await dispatch(getSensoryEvaluationKPIByProductId(productId));
      await dispatch(getSensoryKpi())
      await dispatch(getProductVersion())
      await dispatch(stopAnimation());

    }

    GetData();
  }, []);

  useEffect(() => {
    if (productData !== existingProductData) {
      existingProductData = productData;
      setProductData();
    }
  }, [productData]);
  useEffect(()=>{
    if(state.food_category_id)
    {
      // Filter the `sensoryKpiLisitng` array based on `food_category_id`
      const fitlerList = sensoryKpiLisitng.filter((el:any)=> el.food_category_id == state.food_category_id)

      // filtered list and get options label,value
      const kpiListingOptions = GetKpiListing(fitlerList)
      //  setFoodSensory(kpiListingOptions)
      setSensoryKPIs(kpiListingOptions)

    }
  },[state.food_category_id])

  useEffect(() => {
    if (productTeamMemberData && productTeamMemberData.length) {
      const data = [...productTeamMemberData];
      // check for the lead
      const leadIndex = data.findIndex(
        (val: any) => val.team_member_role_id === productTeamMemberLeadRoleId
      );
      if (leadIndex !== -1) {
        const [lead] = data.splice(leadIndex, 1);
        setState((prevState) => ({
          ...prevState,
          product_team_lead_user_id: lead.user_id,
          product_team_lead_id: lead.id,
        }));
      }
      const memberData:teamMembersInterface[] = [];
      data.forEach((element) => {
        const { team_member_role_id, user_id, id } = element;
        const theOneIndex = memberData.findIndex(
          (val:teamMembersInterface) => val.roleId === team_member_role_id
        );
        if (theOneIndex !== -1) {
          memberData[theOneIndex].userId.push({
            id,
            value: user_id,
            label: `${element.first_name} ${element.last_name || ''}`,
          });
        } else {
          memberData.push({
            roleId: team_member_role_id,
            userId: [
              {
                id,
                value: user_id,
                label: `${element.first_name} ${element.last_name || ''}`,
              },
            ],
          });
        }
      });
      setTeamMembers(memberData);
    }
  }, [productTeamMemberData]);

  useEffect(() => {
    if (productKPI && productKPI.length > 0) {
      // dispatch(getSensoryKpi())
      const data = variantKpiDataTransform(productKPI);
      const productKpiData = userProductKpiDataTransform(productKPI);
      setKPIs(data);
      setProductKpis(productKpiData);
    }
  }, [productKPI]);

  useEffect(() => {
    if (productSensoryEvaluations && productSensoryEvaluations.length) {
      const  data2 = productSensoryEvaluations.map((el)=>({
        label: el.sensory_evaluation_kpi,
        value:parseInt(el.sensory_evaluation_kpi_id),
        id:el.id
      }))


      setSensoryKPIs(data2)

    }
  }, [productSensoryEvaluations]);

  if (isNaN(productId)) {
    return (
      <NavigateWithToaster
        message={'product.invalidId'}
        type={'error'}
        to={'/'}
        replace={true}
      />
    );
  }

  const getProductVarients = (foodCategoryId:number, productCategoryId?:number)=>{

    if (productVersions?.length && Number.isInteger(foodCategoryId) ){
      let varientList:any = []
      productVersions?.forEach((version:any)=>{
        if (version?.food_category_id == foodCategoryId ){
           const data = {
            "label": version?.varient_name,
            "value": version?.varient_id,
           }
           let flag = false;
           varientList?.forEach((ele:any)=>{
            if (ele?.value == version?.varient_id){
              flag = true
            }
           })

           if (flag == false){
             varientList.push(data);
           }
        }
      })

      setVarientList(varientList)
    }
  }

  const getProductFlavors = (varient:number)=>{
    if (productVersions.length && Number.isInteger(state.food_category_id) &&  Number.isInteger(varient)){
      let flavorList:any = []
      productVersions?.forEach((version:any)=>{
        if (version?.food_category_id == state.food_category_id && version?.product_category_id == state?.product_category_id && version?.varient_id == varient){
           const data = {
            "label": version?.flavor_name,
            "value": version?.flavor_id,
          }

          flavorList.push(data);
        }
      })
      
      setFlavorsList(flavorList)
    }
  }


  const handleSensoryKPI = (event:ReactMultiSelectInterface) => {
    const { value } = event.target;

     setSensoryKPIs(value);
     if(value.length)
     {
       setSensoryError('')
     }

  };


  const addKPI = (parentIndex: number) => {
    const updatedKpis = [...kpis];
    updatedKpis[parentIndex]?.variantKpiState?.push({
      variantKpiLevel: null,
      variantKpiListingId: [
        {
          variantKpiListingId: null,
          variantKpiValue: '',
          error: '',
        },
      ],
    });
    setKPIs(updatedKpis);
  };


  const addVariant = () => {
    const newVariant = {
      lookup_product_category_id: null,
      lookup_product_category_id_error:'',
      lookup_product_varient_id: null,
      lookup_product_varient_id_error: '',
      lookup_product_flavor_id: null,
      lookup_product_flavor_id_error:'',
      product_version_id : null,
      variantName: '',
      variantKpiState: [{
        variantKpiLevel: null,
        variantKpiListingId: [
          {
            variantKpiListingId: null,
            variantKpiValue: '',
            error: '',
          },
        ],
      }],
    };
    setKPIs([...kpis, newVariant]);
  };

  const addKpiChild = (parentIndex:number, index:number) => {
    const cloned = [...kpis];
    const parent = cloned[parentIndex];

    // Ensure kpiState[index].kpiListingId exists
    if (!parent.variantKpiState[index].variantKpiListingId) {
      parent.variantKpiState[index].variantKpiListingId = [];
    }

    parent?.variantKpiState[index]?.variantKpiListingId.push({
      variantKpiListingId: null,
      variantKpiValue: '',
      error: '',
    });

    setKPIs(cloned);
  };
  const setProductData = () => {
    if (productData) {
      const productStateData: productDataInterfaceType =
        getProductStateData(productData);
      setState((prevState) => ({ ...prevState, ...productStateData }));
    }
  };
  const isKpiStateEmpty = (kpiState:VariantKpiStateType[]) => {
    return kpiState.some((val) => val.variantKpiLevel === null);
  };
  const getProductStateData = (productData: ProductWithAdditivesState) => {
    const {
      product_name,
      product_category_id,
      product_group,
      food_category_id,
      description,
      product_photos,
      product_files,
      is_test,
      product_versions
    } = productData;
    const existing_images = [] as UserProductPhotosInterface[];
    const existing_documents = [] as UserProductDocumentsInterface[];
    let defaultId = undefined as number | undefined;
    product_photos &&
      _.map(product_photos, (data) => {
        existing_images.push(data);
        if (data.default_image) {
          defaultId = data.id;
        }
      });
    product_files &&
      _.map(product_files, (data) => {
        existing_documents.push({
          ...data,
          file: `${process.env.S3_BASE_URL}/products/Documents/${data.user_product_id}/${data.file_path}`,
        });
      });
    return {
      product_name: DecodeEntities(product_name),
      product_category_id: product_category_id,
      product_group: product_group,
      food_category_id: food_category_id,
      product_description: DecodeEntities(description),
      existing_images: existing_images,
      defaultImage: { type: 'existing', id: defaultId },
      defaultImageId: defaultId,
      image_files: [],
      existing_documents: existing_documents,
      document_files: [],
      is_test: !!is_test,
      product_varient : product_versions?.lookup_product_varient_id,
      product_flavors : product_versions?.lookup_product_flavor_id,
    };
  };

  const resetSelectError = (name: string) => {
    setState((prevState) => ({ ...prevState, [`${name}_error`]: `` }));
  };

  const uploadImage = (event: React.ChangeEvent<HTMLInputElement> | any, type?:string) => {
    let fileData : any
    if(type == "dragNdrop"){
      fileData = _.map(event, (file) => file);
    }
    else if (type == "clipboard"){
      fileData = []
      const items = (event.clipboardData || event.originalEvent.clipboardData).items;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            fileData.push(blob);
          }
        }
      }
    }
    else{
      const { files } = event.target;
      fileData = _.map(files, (file) => file);
    }
    if(fileData){
      const fixSizeExceeded = fileData.find((data: any) => data.size > 20 * 1024000);
      if (fixSizeExceeded) {
        dispatch(
          pushAlertMessage({
            message: 'imageUpload.exceedSizeLimit20mb',
            type: 'error',
          })
        );
        return;
      }
      if ([...state.image_files, ...fileData, ...existing_images].length > 10) {
        const remainingCount =
          10 - [...state.image_files, ...existing_images].length;
        const remainingFiles = fileData.filter(
          (data:any, index:any) => index < remainingCount
        );
        setState((prevState) => ({
          ...prevState,
          image_files: [...prevState.image_files, ...remainingFiles],
          image_files_error: '',
        }));
        dispatch(
          pushAlertMessage({ message: 'imageUpload.limit10', type: 'error' })
        );
      } else {
        setState((prevState) => ({
          ...prevState,
          image_files: [...prevState.image_files, ...fileData],
          image_files_error: '',
        }));
      }
    }

    if(type == "dragNdrop"){
    //  event = undefined
    }
    else{      
      event.target.files = null;
    }
    
  };

  const modifyFiles = (files: any, newRelativePath: any) => {
    const modifiedFiles = Array.from(files).map((file: any) => {
      const modifiedFile = new File([file], file.name, { type: file.type });
      Object.defineProperty(modifiedFile, 'name', {
        writable: false,
        value: `${newRelativePath}/${file.name}`,
      });
      Object.defineProperty(modifiedFile, 'file_name', {
        writable: false,
        value: `${file.name}`,
      });
      return modifiedFile;
    });
    return modifiedFiles;
  };

  const modifyUrl = (url: any, webLinkFileName:string, newRelativePath: string): any => {
    const modifiedUrls = {
      name: `${newRelativePath}/${url}`,
      file_name: webLinkFileName,
      lastModified: new Date().getTime(),
      lastModifiedDate: new Date(),
      type: 'url',
    };
    return modifiedUrls;
};

  const uploadDocument = (files: any, mainFolder: string, subFolder: string) => {
    // const { files } = event.target;
    if (files) {
      const modifiedFiles = modifyFiles(files, `${mainFolder.replace(/\s+/g, '_')}/${subFolder.replace(/\s+/g, '_')}`);
      let fileData = _.map(modifiedFiles, (file) => file);
      const fixSizeExceeded = fileData.find((data) => data.size > 100 * 1024000);
      if (fixSizeExceeded) {
        dispatch(
          pushAlertMessage({
            message: 'documentUpload.exceedSizeLimit100mb',
            type: 'error',
          })
        );
        return;
      }
      if ([...state.document_files, ...fileData].length > 10) {
        const remainingCount = 10 - state.document_files.length;
        const remainingFiles = fileData.filter(
          (data, index) => index < remainingCount
        );
        dispatch(
          pushAlertMessage({ message: 'documentUpload.limit10', type: 'error' })
        );
        setState((prevState) => ({
          ...prevState,
          document_files: [...prevState.document_files, ...remainingFiles],
          document_files_error: '',
        }));
      } else {
        setState((prevState) => ({
          ...prevState,
          document_files: [...prevState.document_files, ...fileData],
          document_files_error: '',
        }));
      }
    }
    // event.target.files = null;
  };

  const uploadDocumentLink = (link: string, webLinkFileName: string, mainFolder: string, subFolder: string) => {
    const httpsRegex = /^https:\/\//i;
    const modifiedLink = modifyUrl(link, webLinkFileName, `${mainFolder.replace(/\s+/g, '_')}/${subFolder.replace(/\s+/g, '_')}`);
    if (!link || !webLinkFileName) {
      // If either link or webLinkFileName is missing
      dispatch(
          pushAlertMessage({
              message: 'Please enter both the web link and the file name.',
              type: 'error',
          })
      );
    } else if (!httpsRegex.test(link)) {
        // If the link is not a valid HTTPS link
        dispatch(
            pushAlertMessage({
                message: 'Invalid web link. Please provide a valid HTTPS link starting with https://',
                type: 'error',
            })
        );
    } else {
        // If the link is a valid HTTPS link and file name is provided, add it to the state
        setState((prevState) => ({
            ...prevState,
            document_url: [...prevState.document_url, modifiedLink],
            document_url_error: '',
        }));
        setWebLink("");
        setWebLinkFileName("");
    }
};

  const removeFile = (fileId: any, newDocument: boolean) => {
    const isURL = fileId.type === 'url';
    
    setState((prevState) => ({
      ...prevState,
      document_files: prevState.document_files.filter((document_file, fileIndex)=>fileIndex !== fileId),
      document_files_error: '',
    }));
    if (newDocument) {
      if (isURL) {
        setState((prevState) => {
          const updatedState = {
              ...prevState,
              document_url: prevState.document_url.filter((url) => url.key !== fileId.key),
          };
          return updatedState;
        });
     }
      else{
        const newDocuments = [
          ...state.document_files
            .slice(0, fileId)
            .concat(...state.document_files.slice(fileId + 1)),
        ];
        setState((prevState) => ({
          ...prevState,
          document_files: newDocuments,
          documentsError: '',
        }));
      }
    } else {
      const existingDocuments = [
        ...state.existing_documents
          .slice(0, fileId)
          .concat(...state.existing_documents.slice(fileId + 1)),
      ];
      setState((prevState) => ({
        ...prevState,
        existing_documents: existingDocuments,
        existing_document_deleted_ids: [...state.existing_document_deleted_ids, fileId],
      }));
    }
  };

  const addTeamMember = () => {
    setTeamMembers([...teamMembers, { roleId: 0, userId: [] }]);
  };

  const handleSelectTeam = async (e: any, index: number) => {
    setTeamMemberError('');
    const { value, name } = e.target;
    const cloned = [...teamMembers];
    if (name === 'product_team_member_value') {
      if (value.length > 3) {
        setTeamMemberError('There can be max 3 user per-role');
        return;
      }
      if (cloned[index].userId.length < value.length) {
        cloned.splice(index, 1, {
          roleId: teamMembers[index].roleId,
          userId: value,
        });
        setTeamMembers(cloned);
        return;
      }
      let deleted: number = 0;
      cloned[index].userId.forEach((val: any) => {
        const theOne = value.findIndex(
          (newArrItem: any) => newArrItem.id === val.id
        );
        if (theOne === -1 && val.id !== 0) {
          deleted = val.id;
        }
      });
      if (deleted) {
        await dispatch(startAnimation());
        cloned.splice(index, 1, {
          roleId: teamMembers[index].roleId,
          userId: value,
        });

        dispatch(
          deleteTeamMember(deleted, async () => {
            setTeamMembers(cloned);
            await dispatch(stopAnimation());
            return;
          })
        );
      } else {
        cloned.splice(index, 1, {
          roleId: teamMembers[index].roleId,
          userId: value,
        });
        setTeamMembers(cloned);
      }
    } else {
      cloned[index] = {
        ...cloned[index],
        roleId: value,
      };
    }
    setTeamMembers(cloned);
  };


  // const handleLisitng = (
  //   e: React.ChangeEvent<
  //     HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
  //   >
  // ) => {
  //   const { name, value } = e.target;
  //   const clonedKpis = [...kpis];

  //   for (let i = 0; i < clonedKpis.length; i++) {
  //     for (let j = 0; j < clonedKpis[i].kpiListingId.length; j++) {
  //       if (kpis[i].kpiListingId[j].kpiListingId !== null) {
  //         kpis[i].kpiListingId[j].error = '';
  //       }
  //     }
  //   }

  //   setKPIs(clonedKpis);
  // };
  const handleSelectKPI = (
    e: ReactSelectInterface,
    kpiIndex: number,
    variantIndex:number,
    field:string
  ) => {
    const { value } = e.target;
    const updatedKpis = [...kpis];

    updatedKpis[variantIndex].variantKpiState[kpiIndex].variantKpiLevel = value;
    setKPIs(updatedKpis);
  };

  const handleChildren = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    variantIndex: number,
    kpiIndex:number,
    childIndex: number
  ) => {
    const { value } = e.target;
    let requireKPIValue = null;
    const listed = kpiListing.find((val: any) => val.id === value);
    requireKPIValue = listed && listed.is_quantify;
    const updatedKpis = [...kpis];

    updatedKpis[variantIndex].variantKpiState[kpiIndex].variantKpiListingId[childIndex].variantKpiListingId = value;
    if (!requireKPIValue) {
      updatedKpis[variantIndex].variantKpiState[kpiIndex].variantKpiListingId[childIndex].variantKpiValue = '';
      updatedKpis[variantIndex].variantKpiState[kpiIndex].variantKpiListingId[childIndex].is_quantify = 0
    }
    if(requireKPIValue)
    {
      updatedKpis[variantIndex].variantKpiState[kpiIndex].variantKpiListingId[childIndex].variantKpiValue = '';
    }

    setKPIs(updatedKpis);
  };
  const deleteKPI = (index: number) => {
    const cloned = [...kpis];
    cloned.splice(index, 1);
    setKPIs(cloned);
    // setKpiError('');
  };
  const removeImage = (key: number, defaultImage: boolean) => {
    const image_files = [
      ...state.image_files
        .slice(0, key)
        .concat(...state.image_files.slice(key + 1)),
    ];
    if (defaultImage) {
      if (state.existing_images.length > 0) {
        markDefaultImage('existing', state.existing_images[0].id);
      } else {
        markDefaultImage('new', 0);
      }
    }
    setState((prevState) => ({ ...prevState, image_files: image_files }));
  };

  const markDefaultImage = (
    type: 'existing' | 'new',
    id: number | string | undefined
  ) => {
    setState((prevState) => ({ ...prevState, defaultImage: { type, id } }));
  };
  const removeExistingImage = (
    key: number,
    id: number,
    defaultImage: boolean
  ) => {
    const existing_images = [
      ...state.existing_images
        .slice(0, key)
        .concat(...state.existing_images.slice(key + 1)),
    ];
    if (defaultImage) {
      if (existing_images.length > 0) {
        markDefaultImage('existing', existing_images[0].id);
      } else {
        markDefaultImage('new', 0);
      }
    }
    setState((prevState) => ({
      ...prevState,
      existing_images: existing_images,
      existingImagesDeletedIds: [...state.existingImagesDeletedIds, id],
    }));
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setState((prevState) => ({
      ...prevState,
      [name]: value,
      [`${name}_error`]: '',
    }));
  };

  const handleKPIValueChange = (e: React.ChangeEvent<HTMLInputElement>, varientIndex: number, index: number, childIndex: number) => {
    const { value } = e.target;
    const updatedKPIs = [...kpis];
    updatedKPIs[varientIndex].variantKpiState[index].variantKpiListingId[childIndex].variantKpiValue = value;
    setKPIs(updatedKPIs);
  };

  const renderKPIValueField = (
    value: number,
    index: number,
    childIndex: number,
    varientIndex: number,
    variantKpiValue: string
  ) => {
    const listed = kpiListing.find((val: any) => val.id === value);
    if (listed && listed.is_quantify) {
      return <div className="col-md-5">
        <input
          value={variantKpiValue}
          style={{ width: '100%' }}
          placeholder="KPI value"
          type="text"
          name="variantKpiValue"
          onChange={(e) => handleKPIValueChange(e, varientIndex, index, childIndex)}
        />
      </div>;
    }
  };
  const handleSelect = (e: ReactSelectInterface) => {
    const { name, value } = e.target;
    setState((prevState) => ({
      ...prevState,
      [name]: value,
      [`${name}_error`]: '',
    }));

    // if (name == "product_category_id"){
    //   setState((prevState) => ({...prevState, product_varient: null, product_flavors:null}))
    //   setVarientList([]);
    //   setFlavorsList([]);
    //   if (state?.food_category_id){
    //     getProductVarients(+state?.food_category_id, +value);
    //   }
    // }
    if (name == "food_category_id"){
      setState((prevState) => ({...prevState, product_team_category: null, product_varient: null, product_flavors:null}))
      setVarientList([]);
      getProductTeamCategory(Number(value))
      setFlavorsList([]);
      deleteVariantDetails()
    }
    if (name == "product_team_category") {
      setState((prevState) => ({...prevState, product_varient: null, product_flavors:null}))
      getProductVarients(value,state?.food_category_id,state?.product_category_id);
      setFlavorsList([]);
    }
    if (name == "product_varient") {
      getProductFlavors(Number(value))
    }
  };

  const handleChangeFlavors = (flavors:any) => {
    setState({...state,product_flavors:flavors?.target?.value})
    
  }


  const deleteVariantDetails = ()=> {
    let updatedVariantIndex = [...kpis]; 
  
    updatedVariantIndex.forEach((variant:any) => {
      variant.lookup_product_flavor_id = null;
      variant.lookup_product_category_id = null;
      variant.lookup_product_varient_id = null;
        variant.variantKpiState.forEach(item => {
          item.variantKpiLevel = '';
          
            item.variantKpiListingId.forEach(listing => {
                listing.variantKpiValue = ""; 
                listing.variantKpiListingId = ""
            });
        });
    });
    setKPIs([...updatedVariantIndex])
    let randomNum = getRandomNumber(1, 100); 
    setIsEdit(randomNum);

  }

  function getRandomNumber(min:number, max:number) {
    return Math.random() * (max - min) + min;
  }
  

  const deleteKPIs = (varientIndex:number, index:number|undefined, type?:string) => {
      let updatedVariantIndex = [...kpis]; 
      if (type) {
          // Empty all values when type is passed
          updatedVariantIndex.forEach((variant:any,i:number) => {
            if (i == varientIndex){
              variant.variantKpiState.forEach((item:any) => {
                item.variantKpiLevel = '';
                
                item.variantKpiListingId.forEach((listing:any) => {
                  listing.variantKpiValue = ""; // Emptying the value
                  listing.variantKpiListingId = ""
                });
              });
            }
          });
      } else {
          // Remove the specific KPI at the provided indices
          updatedVariantIndex[varientIndex].variantKpiState.splice(index, 1);
      }
      
      
      setKPIs(updatedVariantIndex);

  };

  const HandleOnBlurKpis = (name:string,index:number) => {
    
    const updatedVariantKPIs = kpis.map((variant: any, i: number) => {
      if (i === index) {
        let variantData = {...variant};
        if (!variant[name]) {
          variantData[`${name}_error`] = `${name}.required`;
        } else {
          variantData[`${name}_error`] = null;
        }
        return variantData;
      }
      return variant;
    });
  
    setKPIs(updatedVariantKPIs);

  } 

  const getProductTeamCategory = (categoryId:number, productCategoryId?:number)=>{
    if (productVersions?.length && Number.isInteger(categoryId) ){
      let product_team_category:any = []
      productVersions?.forEach((version:any)=>{
        if (version?.food_category_id == categoryId){
           const data = {
            "label": version?.product_category_name,
            "value": version?.product_team_category_id,
           }
           let flag = false;
           product_team_category?.forEach((ele:any)=>{
            if (ele?.value == version?.product_team_category_id){
              flag = true
            }
           })

           if (flag == false){
             product_team_category.push(data);
           }
        }
      })
      setProductTeamCategoryList(product_team_category)
    }
  }

  const resetSelectKpisError = (name: string,index:number) => {
    kpis?.forEach((varient:any, i: number)=>{
      if (i == index) {
        varient[name] ? varient[`${name}_error`] ='' :null ;
      }
    })

    setKPIs(kpis);
  };


  const HandleKpiSelector = (value:string,name:string,index:number)=>{
    
    kpis?.forEach((varient:any, i: number)=>{
      if (i == index){ 
        varient[name] = value; 
        varient[`${name}_error`] = null;
      }
    })

    setKPIs(kpis);
  }



  const checkValidation = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (value.length === 0) {
      setState((prevState) => ({
        ...prevState,
        [`${name}_error`]: `${name}.required`,
      }));
    }
  };

  const checkSelectValidation = (name: string) => {
    if (!state[name] || state[name] === '') {
      setState((prevState) => ({
        ...prevState,
        [`${name}_error`]: `${name}.required`,
      }));
    }
  };

  const resetErrorMessage = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name } = e.target;
    setState((prevState) => ({ ...prevState, [`${name}_error`]: '' }));
  };

  const startLoading = () => {
    setState((prevState) => ({ ...prevState, loading: true }));
  };

  const stopLoading = () => {
    setState((prevState) => ({ ...prevState, loading: false }));
  };

  const handleUpdateProduct = async (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();

    await UpdateData('productDetail');
  };

  const handleEditIngredientProduct = async (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    await UpdateData('uploadLabel');
  };

  const handleFolderClick = (folder: Folder) => {
    setCurrentFolder(folder);
    setCurrentSubFolder(null);
  };

  const handleSubFolderClick = (subFolder: string) => {
    setCurrentSubFolder(subFolder);
  };

  const navigateBack = () => {
    if (currentSubFolder) {
      setCurrentSubFolder(null);
    } else {
      setCurrentFolder(null);
    }
  };

  const deleteChildrenKPI = (varientIndex:number,parentIndex: number, childIndex: number) => {
    const cloned = [...kpis];
    cloned[varientIndex].variantKpiState[parentIndex].variantKpiListingId.splice(childIndex, 1);
    setKPIs(cloned);
    setKpiError('');
  };

  const UpdateData = async (redirectTo: string) => {

    if (!validate() || !productId) return null;
    const ImageDataChanged = ValidateImageDataChanged(),
      ProductDataChanged = validateChanges(),
      DefaultImageChanged = validateDefaultImageChange();

    if(redirectTo =='uploadLabel')
      {
      await setState((prevState) => ({ ...prevState, loading: true }));

    }
    else{
      await setState((prevState) => ({ ...prevState, updateLoader: true }));
    }
    if (state.product_team_lead_id) {
      await dispatch(
        updateTeamMember(
          {
            teamMembers: [
              {
                id: state.product_team_lead_id,
                user_id: state.product_team_lead_user_id,
                team_member_role_id: 1,
              },
            ],
          },
          () => {}
        )
      );
    } else {
      const teamData = {
        teamMembers: [
          {
            team_member_role_id: productTeamMemberLeadRoleId,
            user_id: state.product_team_lead_user_id,
          },
        ],
        user_product_id: productId,
      };
      await dispatch(createTeamMembers(teamData, (status, response) => {}));
    }

    // update or create teamMemebers
    const needToUpdateTeamMembers: {
      team_member_role_id: number;
      user_id: number;
      id: number;
    }[] = [];
    const needToCreateTeamMembers: {
      team_member_role_id: number;
      user_id: number;
    }[] = [];
    teamMembers.forEach((element) => {
      const { roleId, userId } = element;
      const needToCreate = userId.filter((val) => !val.id);
      const needToUpdate = userId.filter((val) => val.id);
      needToCreate.forEach((user) => {
        needToCreateTeamMembers.push({
          team_member_role_id: roleId,
          user_id: user.value,
        });
      });
      needToUpdate.forEach((user) => {
        needToUpdateTeamMembers.push({
          team_member_role_id: roleId,
          user_id: user.value,
          id: user.id,
        });
      });
    });
    const teamDataForUpdate = {
      teamMembers: needToUpdateTeamMembers,
    };
    const teamDataForCreation = {
      teamMembers: needToCreateTeamMembers,
      user_product_id: productId,
    };
    if (teamDataForUpdate.teamMembers.length) {
      dispatch(updateTeamMember(teamDataForUpdate, async () => {}));
    }
    if (teamDataForCreation.teamMembers.length) {
      dispatch(createTeamMembers(teamDataForCreation, async () => {}));
    }
    // update or create kpis 

    const needToCreateKpi: any = [];
    const needToUpdateKpi: any = [];

    kpis.forEach((element) => {
      
      const { product_version_id} = element
      element.variantKpiState.forEach((ele) => {
        const { variantKpiLevel }  = ele;
        const needToCreate = ele.variantKpiListingId.filter((val) => !val.id);
        const needToUpdate = ele.variantKpiListingId.filter((val) => val.id);
        needToCreate.forEach((ele) => {
          needToCreateKpi.push({
            // product_version_id: product_version_id,
            user_product_kpi_lookup_id: ele.variantKpiListingId,
            kpi_level: variantKpiLevel,
            kpi_value: ele.variantKpiValue,
            product_team_category_id : element?.lookup_product_category_id,
            product_flavors : element?.lookup_product_flavor_id,
            product_varient : element?.lookup_product_varient_id,
            product_version_id : element?.product_version_id
          });
        });
        needToUpdate.forEach((ele) => {
          const { user_product_version_id } = ele;

          const findVariantName = productKPI.find(
            (item:any) => item.productKPIVersion && item.productKPIVersion?.id === product_version_id
          );

          const variantId = (findVariantName && Object.keys(findVariantName).length) ? user_product_version_id : '';

          needToUpdateKpi.push({
            // product_version_id: product_version_id,
            user_product_kpi_lookup_id: ele.variantKpiListingId,
            kpi_level: variantKpiLevel,
            kpi_value: ele.variantKpiValue,
            user_product_version_id: variantId,
            user_product_id: productId,
            id: ele.id,
            lookup_product_category_id : element?.lookup_product_category_id,
            lookup_product_flavor_id : element?.lookup_product_flavor_id,
            lookup_product_varient_id : element?.lookup_product_varient_id,
            product_version_id : element?.product_version_id
          });
        });
      });
    });
    

    const needToCreateProductKpi: any = [];
    const needToUpdateProductKpi: any = [];

    productKpis.forEach((element) => {
      const { productKpiLevel, productKpiListingId } = element;
      const needToCreateProduct = productKpiListingId.filter((val) => !val.id);
      const needToUpdateProduct = productKpiListingId.filter((val) => val.id);
      needToCreateProduct.forEach((ele) => {
        needToCreateProductKpi.push({
          user_product_kpi_lookup_id: ele.productKpiListingId,
          kpi_level: productKpiLevel,
          kpi_value: ele.productKpiValue,
        });
      });
      needToUpdateProduct.forEach((ele) => {
        needToUpdateProductKpi.push({
          user_product_kpi_lookup_id: ele.productKpiListingId,
          kpi_level: productKpiLevel,
          kpi_value: ele.productKpiValue,
          user_product_id: productId,
          id: ele.id,
        });
      });
    });

    const kpiData = {
      kpi: [...needToCreateKpi, ...needToCreateProductKpi],
      user_product_id: productId,
    };

    const kpiUpdateData = {
      kpiUpdate: [...needToUpdateKpi, ...needToUpdateProductKpi],
    };


    if (needToUpdateKpi.length || needToUpdateProductKpi.length) {
      dispatch(
        updateKPI(kpiUpdateData, async (status, resposne) => {
        })
      );
    }
    if (needToCreateKpi.length || needToCreateProductKpi.length) {
      dispatch(
        createKPI(kpiData, async (status, response) => {
        })
      );
    }

    // //  delete kpis Ids which not match
    let unmatchedKpisIds = productKPI.filter((obj)=>{
      return ![...needToUpdateKpi, ...needToUpdateProductKpi].some(object=>{
        return obj.id == object.id
      })
    })

    let deleteKpiIds = unmatchedKpisIds.map((el)=>el.id);

    if(deleteKpiIds.length>0)
    {
      dispatch(
        deleteProductKPI(
          deleteKpiIds,
          async () => {}
        )
      );
    }
    // delete sensory Ids which not match
    let toBeDeleteSensoryIds = productSensoryEvaluations.filter((obj)=>{
      return !sensoryKPI.some(object=>{
        return obj.id == object.id
      })

    })
    let sensoryDeleteIds = toBeDeleteSensoryIds.map((el)=>el.id);

    if (sensoryDeleteIds.length > 0) {
      dispatch(
        deleteSensoryEvaluationKPI(
          sensoryDeleteIds,
          async () => {}
        )
      );
    }
    // update or create sensory kpi 
    let sensoryKPIData = sensoryKPI
      .filter((val:any) => !val.id)
      .map((val) => {
        return {
          user_product_id: productId,
          sensory_evaluation_kpi_id: +val.value,
        };
      });
    if (sensoryKPIData.length) {
      await dispatch(
        createSensoryKPI(
          { sensoryEvaluations: sensoryKPIData },
          (status, kpiResponse) => {}
        )
      );
    }

    sensoryKPIData = sensoryKPI
      .filter((val:any) => val.id)
      .map((val:kpiListingInterface) => {
        return {
          user_product_id: productId,
          sensory_evaluation_kpi_id: val.value,
          id: val.id,
        };
      });
    if (sensoryKPIData.length) {
      await dispatch(
        updateSensoryEvaluationKPI(
          { sensroyEvaluationData: sensoryKPIData },
          (status, kpiResponse) => {}
        )
      );
    }
    if(needToCreateKpi.length || needToUpdateKpi.length)
    {
      await dispatch(getKPIByProductId(productId));
    }
    if(redirectTo =='uploadLabel')
    {
      await setState((prevState) => ({ ...prevState, loading: false }));

    }
    else{
      await setState((prevState) => ({ ...prevState, updateLoader: false }));
    }

    if (ImageDataChanged || ProductDataChanged || DefaultImageChanged
      || state.document_files.length || state.existing_document_deleted_ids.length || state.document_url.length) {        
      if (DefaultImageChanged) {
        startLoading();
        const onlyDefaultImageChanged = !(
          ImageDataChanged || ProductDataChanged
        );
        await dispatch(
          SetProductDefaultImage(
            productId,
            { image_id: state.defaultImage.id },
            onlyDefaultImageChanged,
            (response: any) => {
              if (!!response.status && onlyDefaultImageChanged) {
                navigateToProduct(redirectTo, true);
                stopLoading();
              }
            }
          )
        );
      }

      if (ImageDataChanged) {
        const { existingImagesDeletedIds, image_files, defaultImage } = state;
        startLoading();
        const newImageUploaded = image_files && image_files.length > 0;
        if (existingImagesDeletedIds.length > 0) {
          await dispatch(
            deleteProductImage(
              { product_id: productId, image_ids: existingImagesDeletedIds },
              !newImageUploaded,
              (response: any) => {
                if (!!response.status && !newImageUploaded) {
                  navigateToProduct(redirectTo, true);
                  stopLoading();
                }
              }
            )
          );
        }
        if (image_files && image_files.length > 0) {
          let newImagesParams = new FormData();
          _.map(image_files, async (imageFile: File, index: number) => {
            if (defaultImage.type === 'new' && defaultImage.id == index) {
              newImagesParams.append(`default_image`, imageFile);
            } else {
              newImagesParams.append(`images${index + 1}`, imageFile);
            }
          });
          await dispatch(
            addProductImages(
              { id: productId, imageParams: newImagesParams },
              !ProductDataChanged,
              (response: any) => {
                if (!!response.status && !ProductDataChanged) {
                  navigateToProduct(redirectTo, true);
                  stopLoading();
                }
              }
            )
          );
        }
      }
      if (ProductDataChanged) {
        const {
          product_name,
          product_category_id,
          product_group,
          food_category_id,
          product_description,
          is_test,
          product_varient,
          product_flavors
        } = state;
        startLoading();
        const paramsData: UpdateProductInterface = {
          product_name: product_name.trim(),
          product_group: product_group,
          product_category_id: product_category_id,
          food_category_id: food_category_id,
          is_test,
          product_description: product_description.trim(),
          product_varient_id : product_varient,
          product_flavor_id : product_flavors,
        };
        await dispatch(
          updateProduct(
            productId,
            paramsData,
            async (status: boolean, response: any) => {
              if (!status) {
                response.errors &&
                  _.map(response.errors, (error) => {
                    setState((prevState) => ({
                      ...prevState,
                      [`${error.param}_error`]: error.msg,
                    }));
                  });
              } else {
                navigateToProduct(redirectTo, true);
              }
            }
          )
        );
      }

      const newly_uploaded_documents = [] as UserProductDocumentsInterface[];
      let existing_uploaded_documents = state.existing_documents;
      const productDocFormData = new FormData();
      if(state.document_url.length || state.document_files.length){
        startLoading();
        if(state.document_url.length){
          let productDocURL:any = []
          _.map(state.document_url, async (documentFile: string, index: number) => {
            productDocURL.push(documentFile)
            // productDocFormData.append(`documents/${documentFile.name}/${index + 1}`, documentFile);
          });
          productDocFormData.append("productDocURL", JSON.stringify(productDocURL));
        }
        if(state.document_files.length){
          _.map(state.document_files, async (documentFile: File, index: number) => {
            productDocFormData.append(`documents/${documentFile.name}/${index + 1}`, documentFile);
          });
        }
        await dispatch(
          AddProductDocuments({
            id: productId,
            documentParams: productDocFormData,
          }, false, (productDocResponse: any) => {
            _.map(productDocResponse.data, (data) => {
              newly_uploaded_documents.push({
                ...data,
                file: `${process.env.S3_BASE_URL}/products/Documents/${data.user_product_id}/${data.file_path}`,
              });
            });
            existing_uploaded_documents = existing_uploaded_documents.concat(newly_uploaded_documents);
            stopLoading();
          })
        );
      }

      if (state.existing_document_deleted_ids.length) {
        startLoading();
        await dispatch(
          DeleteProductDocument({
            product_id: productId,
            document_ids: state.existing_document_deleted_ids,
          }, false, (productDocResponse: any) => {
            stopLoading();
          })
        );
      }

      if (newly_uploaded_documents.length || state.existing_document_deleted_ids.length) {
        setState((prevState)=>{
          return {
            ...prevState,
            existing_documents: existing_uploaded_documents,
            document_files: [],
            // existing_document_deleted_ids: [],
          }
        });
        navigateToProduct(redirectTo, true);
        stopLoading();
      }

      stopLoading();
    } else {
      const arr = teamMembers.map(member => [member.roleId, member.userId.map(user => user.value)]);
      const checkTeamMember =   [].concat.apply([], ...arr)
      if(productData?.user_id == currentUser?.id || currentUser?.id == state.product_team_lead_user_id || checkTeamMember.find(obj => obj == currentUser?.id) )
      {
        navigateToProduct(redirectTo, true);
      }else{
        navigate('/products');
      }
    }
  };

  const navigateToUploadLabel = (replace?: boolean) => {
    const { product_id: encryptedProductId } = params;
    navigate(`/uploadLabel/${encryptedProductId}`, { replace: !!replace });
  };

  const navigateToProduct = (url: string, replace?: boolean) => {
    const { product_id: encryptedProductId } = params;
    navigate(`/${url}/${encryptedProductId}`, { replace: !!replace });
  };

  const handleErrorKpis = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    const clonedKpis = [...kpis];
    for (let i = 0; i < clonedKpis.length; i++) {
      if (clonedKpis[i].kpiLevel !== null) {
        clonedKpis[i] = { ...clonedKpis[i], kpiLevelError: '' };
      }
    }
    setKPIs(clonedKpis);
  };

  // const deleteKPIs = (varientIndex:number, index:number) => {
  //   const updatedKPIs = [...kpis];
  //   // Remove the specific KPI at the provided indices
  //   updatedKPIs[varientIndex].variantKpiState.splice(index, 1);

  //   // Update state with the modified KPI array
  //   setKPIs(updatedKPIs);
  // };
  const ValidateImageDataChanged = () => {
    const { existingImagesDeletedIds, image_files } = state;
    return existingImagesDeletedIds.length > 0 || image_files.length > 0;
  };

  const validateDefaultImageChange = () => {
    const { defaultImage, defaultImageId } = state;
    return (
      defaultImage.type === 'existing' && defaultImage.id != defaultImageId
    );
  };
  const handleIsTestSwitch = (isTested: boolean) => {
    setState((prevState) => ({ ...prevState, is_test: isTested }));
  };

  const validateChanges = () => {
    if (!productData) return false;
    const {
      product_name,
      product_category_id,
      food_category_id,
      product_description,
      is_test,
      product_varient,
      product_flavors,
    } = state;
    const productStateData: productDataInterfaceType =
      getProductStateData(productData);
    if (product_name.trim() !== productStateData.product_name.trim()) {
      return true;
    }
    if (
      product_description.trim() !== productStateData.product_description.trim()
    ) {
      return true;
    }
    if (product_category_id !== productStateData.product_category_id) {
      return true;
    }
    if (food_category_id !== productStateData.food_category_id) {
      return true;
    }
    if (is_test !== productStateData.is_test) {
      return true;
    }
    if(product_varient !== productStateData?.product_varient) {
       return true
    }
    if (product_flavors !== productStateData?.product_flavors) {
       return true
    }

    return false;
  };

  const validate = () => {
    let error = false;
    setState((prevState) => ({
      ...prevState,
      product_name_error: '',
      product_category_id_error: '',
      food_category_id_error: '',
      product_description_error: '',
      image_files_error: '',
      product_team_lead_user_id_error: '',
      product_flavors_error: '',
      product_varient_error:''
    }));
    setTeamMemberError('');
    setKpiError('');
    setSensoryError('')

    // sensory kpi errors
    // if(sensoryKPI.length === 0)
    // {
    //   setSensoryError('sensory kpi required');
    //   error = true
    // }
    if (state.product_name.length === 0) {
      setState((prevState) => ({
        ...prevState,
        product_name_error: 'product_name.required',
      }));
      error = true;
    }
    if (state.product_category_id === '') {
      setState((prevState) => ({
        ...prevState,
        product_category_id_error: 'product_category_id.required',
      }));
      error = true;
    }
    if (state.food_category_id === '') {
      setState((prevState) => ({
        ...prevState,
        food_category_id_error: 'food_category_id.required',
      }));
      error = true;
    }
    if (state.product_description.length === 0) {
      setState((prevState) => ({
        ...prevState,
        product_description_error: 'product_description.required',
      }));
      error = true;
    }
    if (!state.image_files?.length && !state.existing_images?.length  && state.product_group === 'foodscience') {
      setState((prevState) => ({
        ...prevState,
        image_files_error: 'imageFile.required',
      }));
      error = true;
    }
    if (!state.product_team_lead_user_id) {
      setState((prevState) => ({
        ...prevState,
        product_team_lead_user_id_error: 'product_team_lead_user_id.required',
      }));
      error = true;
    }
    if (
      teamMembers.some(
        (val) => !val.roleId || !val.userId || (!val.roleId && !val.userId)
      )
    ) {
      setTeamMemberError('Please select team members');
      error = true;
    }
    if (kpis?.length) {
      kpis?.forEach((ele:any, kpiIndex:number) => {
          if (!ele.lookup_product_category_id) {
              ele.lookup_product_category_id_error = "lookup_product_category_id.required";
              error = true;
          }
          if (!ele.lookup_product_varient_id) {
              ele.lookup_product_varient_id_error = "lookup_product_varient_id.required";
              error = true;

          }
          if (!ele.lookup_product_flavor_id) {
              ele.lookup_product_flavor_id_error = "lookup_product_flavor_id.required";
              error = true;

          }
      });
    }
  /*  if (!state.product_varient) {
      setState((prevState) => ({
        ...prevState,
        product_varient_error: 'product_varient.required',
      }));
      error = true;
    }
    if (!state.product_flavors) {
      setState((prevState) => ({
        ...prevState,
        product_flavors_error: 'product_flavors.required',
      }));
      error = true;
    } */


    // const primary = kpis.find(
    //   (val: kpiStateType) => val.kpiLevel === productPrimaryKPIID
    // );
    // if (!primary) {
    //   setKpiError('Please select atleast one primary kpi');
    //   error = true;
    // }
    const cloned = [...kpis];
    // if (!cloned.length) {
    //   setKpiError('Please select kpis');
    //   error = true;
    // }

    // for (let i = 0; i < kpis.length; i++) {
    //   for (let j = 0; j < kpis[i].kpiListingId.length; j++) {
    //     const listed = kpiListing.find(
    //       (val: any) => val.id === kpis[i].kpiListingId[j].kpiListingId
    //     );
    //     if (listed && listed.is_quantify && !kpis[i].kpiListingId[j].kpiValue) {
    //       kpis[i].kpiListingId[j].error =
    //         'Please enter value for all quantified kpis';
    //       error = true;
    //     }
    //     if (!kpis[i].kpiListingId[j].kpiListingId) {
    //       kpis[i].kpiListingId[j].error = 'Please enter kpi listing';
    //       error = true;
    //     }
    //   }
    // }

    // for (let i = 0; i < kpis.length; i++) {
    //   if (kpis[i].kpiLevel === null) {
    //     kpis[i] = {
    //       ...kpis[i],
    //       kpiLevelError: 'Please select kpiListing level',
    //     };
    //   }
    //   const kpiLevelNotAvailable = kpis.every(kpi => kpi.kpiLevel !== productPrimaryKPIID);
    //   if(kpiLevelNotAvailable && kpis[i].kpiLevel)
    //   {
    //     setKpiError('Please select atleast one primary kpi');
    //     error = true
    //   }
    // }
    // kpis.map((kpi) => {
    //   if (!kpi.kpiListingId || kpi.kpiListingId.length === 0) {
    //     setKpiError('Please select kpiListing');
    //     error = true;
    //   }
    // });
    return !error;
  };

  const handleProductSelectKpi = (
    e: ReactSelectInterface,
    index: number,
    field: string
  ) => {
    const { name, value } = e.target;
    const cloned = [...productKpis];

    setKpiError('');
    if (field === 'productKpiListingId') {
      const listed = kpiListing.find((val: any) => val.id === value);

      if (listed && !listed.is_quantify) {
        cloned[index] = {
          ...cloned[index],
          kpiValue: '',
        };
      }
    }

    cloned[index] = {
      ...cloned[index],
      [field]: value,
      productKpiLevelError:''
    };

    setProductKpis(cloned);
  };

  const handleErrorProductKpis = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    const clonedKpis = [...productKpis];
    for (let i = 0; i < clonedKpis.length; i++) {
      if (clonedKpis[i].productKpiLevel !== null) {
        clonedKpis[i] = { ...clonedKpis[i], productKpiLevelError: '' };
      }
    }
    setProductKpis(clonedKpis);
  };

  const handleProductKpiChildren = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    parentIndex: number,
    childIndex: number
  ) => {
    const { name, value } = e.target;
    const cloned: UserProductKpiStateType[]= [...productKpis];
    let requireKPIValue = null;
    if (name === 'productKpiListingId') {
      const listed = kpiListing.find((val: any) => val.id === value);
      requireKPIValue = listed && listed.is_quantify;
      if (requireKPIValue) {
        cloned[parentIndex].productKpiListingId[childIndex] = {
          ...cloned[parentIndex].productKpiListingId[childIndex],
          [name]: value,
          productKpiValue: '',
          is_quantify: 1,
        };
      } else {
        cloned[parentIndex].productKpiListingId[childIndex] = {
          ...cloned[parentIndex].productKpiListingId[childIndex],
          [name]: value,
          is_quantify: 0,
          productKpiValue: '',
          error:''
        };
        setKpiError('')
      }
    } else {
      cloned[parentIndex].productKpiListingId[childIndex] = {
        ...cloned[parentIndex].productKpiListingId[childIndex],
        [name]: value,error:''
      };
    }

    setProductKpis(cloned);
  };

  const handleProductKpiLisitng = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    const clonedKpis = [...productKpis];

    for (let i = 0; i < clonedKpis.length; i++) {
      for (let j = 0; j < clonedKpis[i].productKpiListingId.length; j++) {
        if (productKpis[i].productKpiListingId[j].productKpiListingId !== null) {
          productKpis[i].productKpiListingId[j].error = '';
        }
      }
    }

    setProductKpis(clonedKpis);
  };

  const renderUserProductKPIValueField = (
    value: number,
    index: number,
    childIndex: number,
    kpiValue: string
  ) => {
    const listed = kpiListing.find((val: any) => val.id === value);
    if (listed && listed.is_quantify) {
      return <div className="col-md-5">
        <input
          value={kpiValue}
          style={{ width: '100%' }}
          placeholder="KPI value"
          type="text"
          name="productKpiValue"
          onChange={(e) => handleProductKpiChildren(e, index, childIndex)}
        />
      </div>;
    }
  };

  const deleteChildrenProductKPI = (parentIndex: number, childIndex: number) => {
    const cloned = [...productKpis];
    cloned[parentIndex].productKpiListingId.splice(childIndex, 1);
    setProductKpis(cloned);
    setKpiError('');
  };

  const addUserProductKpiChild = (parentIndex: number) => {
    const cloned = [...productKpis];
    const parent = cloned[parentIndex];
    const child = {
      productKpiListingId: '',
      productKpiValue: '',
      error: '',
    };
    if (!parent.productKpiListingId) {
      parent.productKpiListingId = [];
    }
    parent.productKpiListingId.push(child);

    setProductKpis(cloned);
  };

  const deleteUserProductKPI = (index: number) => {
    const cloned = [...productKpis];
    cloned.splice(index, 1);
    setProductKpis(cloned);
  };
  const addUserProductKPI = () => {
    setProductKpis([
      ...productKpis,
      {
        productKpiLevel: null,
        productKpiListingId: [
          {
            productKpiListingId: null,
            productKpiValue: '',
            is_quantify: null,
            error: '',
          },
        ],
      },
    ]);
  };
  const productGroupOptions = [
    { label: 'FoodScience', value: 'foodscience' },
    { label: 'Cosmetics', value: 'cosmetics' },
  ];
  function goBack() {
    // dispatch(setProductTabMenu('product-ingredients'));
    dispatch(setProductTabMenu('project-report'));
    dispatch(setProductFormulationsTabMenu('formulation-ingredients'));
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(`/uploadLabel/${params.product_id}`);
    }
  }

  const { image_files, existing_images } = state;

  function handleDrop(event:any) {
    event.preventDefault();
    const fileData = _.map(event.dataTransfer.files, (file) => file);
    uploadImage(event.dataTransfer.files , "dragNdrop")
  }

  function handleDragOver(event:any) {
    event.preventDefault();
  }
  
  function handleDragEnter(event:any) {
    event.preventDefault();
    event.target.classList.add('drag-over');
  }
  
  function handleDragLeave(event:any) {
    event.preventDefault();
    event.target.classList.remove('drag-over');
  }

  return (
    <>

      <section className="main-section">

        <div className="container-fluid">
          <div className="inner-section">
            <div className="d-flex w-100 mb-3 flex-wrap heading">
              <h2>
                <span
                  onClick={goBack}
                  className={state.loading ? 'disabled' : 'cursor-pointer'}
                  aria-hidden="true"
                >
                  <img src={Images.ChevronLeftSvg} className="me-3" alt="" />
                </span>
                Edit Product
              </h2>
            </div>
            <form id={'login-form'} role="form">
              <div className="row">
                <div className="col-sm-7 form-section-outer1 add-product-outer">
                  <div className="row">
                    <div className="col-sm-6">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="test1">
                          Product Label Name
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        <input
                          type="text"
                          placeholder="Enter Product Name"
                          className={`form-control ${
                            state.product_name_error ? 'error' : ''
                            }`}
                          name="product_name"
                          required={true}
                          maxLength={50}
                          onBlur={checkValidation}
                          onFocus={resetErrorMessage}
                          onChange={handleChange}
                          disabled={state.loading}
                          value={state.product_name}
                        />
                        <MessageAlertDiv
                          message={state.product_name_error}
                          type={'error'}
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="form2Example1">
                          Product Group
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        <Select
                          value={state.product_group}
                          name="product_group"
                          onChange={handleSelect}
                          onBlur={checkValidation}
                          onFocus={resetErrorMessage}
                          required={true}
                          disabled={state.loading}
                          options={productGroupOptions}
                          className={`single-form-select ${
                            state.product_category_id_error ? 'error' : ''
                            }`}
                        />
                        <MessageAlertDiv
                          message={state.product_group_error}
                          type={'error'}
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="form2Example1">
                          Product Category
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        <Select
                          value={state.product_category_id}
                          name="product_category_id"
                          onChange={handleSelect}
                          onBlur={checkValidation}
                          onFocus={resetErrorMessage}
                          required={true}
                          disabled={state.loading}
                          options={productCategoryOptions}
                          className={`single-form-select ${
                            state.product_category_id_error ? 'error' : ''
                            }`}
                        />
                        <MessageAlertDiv
                          message={state.product_category_id_error}
                          type={'error'}
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="form2Example1">
                          Food Category
                          <b className="text-danger m-lg-1">*</b>
                        </label>

                        <Select
                          value={state.food_category_id}
                          name="food_category_id"
                          onChange={handleSelect}
                          onBlur={checkValidation}
                          onFocus={resetErrorMessage}
                          required={true}
                          disabled={state.loading}
                          options={foodCategoryOptions}
                          className={`single-form-select ${
                            state.food_category_id_error ? 'error' : ''
                            }`}
                        />
                        <MessageAlertDiv
                          message={state.food_category_id_error}
                          type={'error'}
                        />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="form2Example1">
                          Product Lead
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        <Select
                          value={state.product_team_lead_user_id}
                          placeholder={'Select Product Lead'}
                          name="product_team_lead_user_id"
                          onChange={handleSelect}
                          onBlur={() =>
                            checkSelectValidation('product_team_lead_user_id')
                          }
                          required={true}
                          disabled={state.loading}
                          options={productTeamMembersOptions}
                          onFocus={resetErrorMessage}
                          className={`single-form-select ${
                            state.product_team_lead_user_id_error ? 'error' : ''
                            }`}
                        />
                        <MessageAlertDiv
                          message={state.product_team_lead_user_id_error}
                          type={'error'}
                        />
                      </div>
                    </div>



                    <div className="col-sm-6">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="form2Example1">
                          Is Test Product?
                        </label>
                        <Switch
                          onChange={handleIsTestSwitch}
                          checked={state.is_test}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div 
                className="col-sm-5 uploadImage uploadImage1"
                onDrop={handleDrop} 
                onDragOver={handleDragOver} 
                onDragEnter={handleDragEnter} 
                onDragLeave={handleDragLeave}>
                  <div className="w-100 Upimg">
                    <input
                      className="form-control"
                      type="file"
                      value=""
                      accept={'image/png, image/jpg, image/jpeg, image/webp'}
                      multiple={true}
                      id="formFile"
                      onChange={uploadImage}
                    />

                    {!(
                      (image_files && image_files.length !== 0) ||
                      (existing_images && existing_images.length !== 0)
                    ) ? (
                      <>
                        <div
                          className={`multipleUpload uploadSec ${
                            state.image_files_error ? 'error' : ''
                            }`}
                        >
                          <label
                            className="uploadBtn1 cursor-pointer"
                            htmlFor="formFile"
                          >
                            <img
                              className="dummy"
                              src={Images.DummySvg}
                              alt=""
                            />
                            <div>
                              <span className="mt-2">UPLOAD PHOTOS</span>
                            </div>
                          </label>
                        </div>
                        <MessageAlertDiv
                          message={state.image_files_error}
                          type={'error'}
                        />
                      </>
                    ) : (
                      <div className="multipleUpload">
                        <input 
                          type='text' 
                          className='drop-link' 
                          onPaste={(e) => {
                                uploadImage(e, "clipboard");
                              }}>
                        </input>
                        <div className="row">
                          {existing_images &&
                            _.map(existing_images, (image, key) => {
                              const defaultImage =
                                state.defaultImage.type === 'existing' &&
                                state.defaultImage.id == image.id;
                              return (
                                <div className="col-sm-4" key={key}>
                                  <div className="multiImg">
                                    <S3ProductImage
                                      image={image}
                                      className="fullImg"
                                      alt=""
                                    />
                                    {!state.loading && (
                                      <>
                                        {defaultImage ? (
                                          <label
                                            htmlFor="test1"
                                            className={`markDefaultBtn default-marked`}
                                          >
                                            <img
                                              src={Images.StarGreenSvg}
                                              alt=""
                                            />
                                          </label>
                                        ) : (
                                          <Tooltip title="Mark default Image">
                                            <label
                                              htmlFor="test1"
                                              className={`markDefaultBtn default-unmarked`}
                                              onClick={() =>
                                                markDefaultImage(
                                                  'existing',
                                                  image.id
                                                )
                                              }
                                              aria-hidden="true"
                                            >
                                              <img
                                                src={Images.StarOutlineSvg}
                                                alt=""
                                              />
                                            </label>
                                          </Tooltip>
                                        )}
                                        <Tooltip title="Delete Image">
                                          <label
                                            htmlFor="test1"
                                            className="removeBtn"
                                            onClick={() =>
                                              removeExistingImage(
                                                key,
                                                image.id,
                                                defaultImage
                                              )
                                            }
                                            aria-hidden="true"
                                          >
                                            <img
                                              src={Images.CloseImageIcon}
                                              alt=""
                                            />
                                          </label>
                                        </Tooltip>
                                      </>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          {image_files &&
                            _.map(image_files, (image, key) => {
                              const defaultImage =
                                state.defaultImage.type === 'new' &&
                                state.defaultImage.id == key;
                              return (
                                <div className="col-sm-4" key={key}>
                                  <div className="multiImg">
                                    <Base64Image
                                      className="fullImg"
                                      src={image}
                                    />
                                    {!state.loading && (
                                      <>
                                        {defaultImage ? (
                                          <label
                                            htmlFor="test1"
                                            className={`markDefaultBtn default-marked`}
                                          >
                                            <img
                                              src={Images.StarGreenSvg}
                                              alt=""
                                            />
                                          </label>
                                        ) : (
                                          <Tooltip title="Mark default Image">
                                            <label
                                              htmlFor="test1"
                                              aria-hidden="true"
                                              className={`markDefaultBtn default-unmarked`}
                                              onClick={() =>
                                                markDefaultImage('new', key)
                                              }
                                            >
                                              <img
                                                src={Images.StarOutlineSvg}
                                                alt=""
                                              />
                                            </label>
                                          </Tooltip>
                                        )}
                                        <Tooltip title="Delete Image">
                                          <label
                                            htmlFor="test1"
                                            aria-hidden="true"
                                            className="removeBtn"
                                            onClick={() =>
                                              removeImage(key, defaultImage)
                                            }
                                          >
                                            <img
                                              src={Images.CloseImageIcon}
                                              alt=""
                                            />
                                          </label>
                                        </Tooltip>
                                      </>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          {existing_images.length + image_files.length < 10 &&
                            !state.loading && (
                              <div className="col-sm-4">
                                <div className="multiImg">
                                  <div className="d-flex align-items-center justify-content-center flex-column">
                                    <Tooltip title="Upload Images">
                                      <label
                                        className="uploadBtn1 cursor-pointer"
                                        htmlFor="formFile"
                                      >
                                        <img
                                          className="dummy"
                                          src={Images.DummySvg}
                                          alt=""
                                        />
                                        <div>
                                          <span className="mt-2">Add More</span>
                                        </div>
                                      </label>
                                    </Tooltip>
                                  </div>
                                </div>
                              </div>
                            )}
                        </div>
                      </div>
                    )}
                    <MessageAlertDiv
                      message={'uploadFile.limit.files10.size20mb'}
                      className={'font-12px'}
                      type={'success'}
                    />
                  </div>
                </div>
                <div className="col-sm-12 mt-3">
                  <div className="col-sm-12">
                    <div className="form-outline mb-4 formInput">
                      <label className="form-label" htmlFor="form2Example1">
                        Product Team Members
                      </label>
                      {teamMembers.map((val, index) => {
                        return (
                          <div className="sensory-container productTeam">
                            {' '}
                            <div key={val.roleId} className="row">
                              <div className="col-sm-6">
                                <Select
                                  value={val.roleId}
                                  placeholder={'Select Role'}
                                  name="product_team_member_role"
                                  onChange={(e) =>
                                    handleSelectTeam(e, index)
                                  }
                                  required={true}
                                  disabled={state.loading}
                                  options={productTeamMemberRolesOptions.filter(
                                    (role) => {
                                      const theOne = teamMembers.find(
                                        (team, teamIndex) =>
                                          team.roleId === role.value &&
                                          teamIndex !== index
                                      );
                                      return (
                                        role.value !==
                                        productTeamMemberLeadRoleId && !theOne
                                      );
                                    }
                                  )}
                                  className={`single-form-select ${
                                    state.food_category_id_error ? 'error' : ''
                                    }`}
                                />
                              </div>
                              <div className="col-sm-6">
                                <MultipleSelect
                                  disabled={state.loading}
                                  placeholder={'Add Members'}
                                  name={'product_team_member_value'}
                                  className={'multi-select-tag'}
                                  onChange={(e) =>
                                    handleSelectTeam(e, index)
                                  }
                                  selected={val.userId.map((val) => {
                                    return {
                                      value: val.value,
                                      label: val.label,
                                      id: val.id,
                                    };
                                  })}
                                  options={productTeamMembersOptions}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {teamMemberError && (
                        <MessageAlertDiv
                          message={teamMemberError}
                          type={'error'}
                        />
                      )}

                      <button
                        className="btn btn-primary small-btn btn-outline"
                        onClick={addTeamMember}
                        type="button"
                        disabled={
                          Boolean(teamMemberError) ||
                          teamMembers.length === 3 ||
                          teamMembers.some((val) => !val.roleId || !val.userId)
                        }
                      >
                        <i className="fa-solid fa-plus"></i> Add
                      </button>
                    </div>
                  </div>

                  <div className="col-sm-12">
                    <div className="form-outline mb-4 formInput">
                      <label className="form-label" htmlFor="form2Example1">
                        Sensory Evaluation KPI
                        <b className="text-danger m-lg-1">*</b>
                      </label>
                      <div className="col-md-4">
                        <MultipleSelect
                          isClearable={false}
                          disabled={state.loading}
                          placeholder={'Add Sensory Evaluation'}
                          name={'kpi_Listing'}
                          className={`multi-select-tag ${sensoryError ? 'error' : ''}`}
                          onChange={handleSensoryKPI}
                          selected={sensoryKPI.map((val: any) => {
                            return {
                              value: val.value,
                              label: val.label,
                              id: val.id,
                            };
                          })}
                          options={state.product_group=='foodscience'?[]:kpiListingOptions}
                        // options={[]}                        //  options={kpiListingOptions}

                        />
                        {sensoryError && (
                          <MessageAlertDiv
                            message={sensoryError}
                            type={'error'}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="col-sm-12">
                    <div className="form-outline mb-4 formInput">
                      <label className="form-label" htmlFor="form2Example1">
                        Product KPIs
                      </label>
                      {productKpis.map((val, index) => {
                        return (
                          <div className="row mb-2 sensory-container">
                            <div className="col-md-3">
                              <Select
                                value={val.productKpiLevel}
                                placeholder={'Select KPI'}
                                name="kpi_level"
                                onChange={(e) =>
                                  handleProductSelectKpi(e, index, 'productKpiLevel')
                                }
                                required={true}
                                disabled={state.loading}
                                options={[
                                  {
                                    label: 'Primary',
                                    value: 0,
                                  },
                                  {
                                    label: 'Secondary',
                                    value: 1,
                                  },
                                  {
                                    label: 'Tertiary',
                                    value: 2,
                                  },
                                ].filter((obj) => {
                                  const selectedOne = productKpis.find(
                                    (kpi) =>
                                      kpi.productKpiLevel === obj.value && kpi !== val
                                  );
                                  return !selectedOne || selectedOne === val;
                                })}
                                onBlur={handleErrorProductKpis}
                                onFocus={handleErrorProductKpis}
                                className={`single-form-select ${
                                  val.productKpiLevelError ? 'error' : ''
                                  }`}
                              />

                              {val.productKpiLevelError && (
                                <MessageAlertDiv
                                  message={val.productKpiLevelError}
                                  type={'error'}
                                />
                              )}
                            </div>

                            <div className="col-md-9">
                              <div className={`${
                                 val.productKpiListingId.length ? 'kpibox-outer' : ''
                                }`}>
                                { val.productKpiListingId && val.productKpiListingId.map((el, childIndex) => {
                                  const prevOptions = val.productKpiListingId.slice(0, childIndex);
                                  const nextOptions = val.productKpiListingId.slice(childIndex + 1);
                                  const options = productKPIListingOptions.filter(option => {
                                    const notSelectedInPrev = !prevOptions.some(
                                      prevOption => prevOption.productKpiListingId === option.value
                                    );
                                    const notSelectedInNext = !nextOptions.some(
                                      nextOption => nextOption.productKpiListingId === option.value
                                    );
                                    return notSelectedInPrev && notSelectedInNext;
                                  });
                                  return (
                                    <div className="row kpibox">
                                      <div className="col-md-5">
                                        <Select
                                          value={el.productKpiListingId}
                                          placeholder={'Select KPI'}
                                          name="productKpiListingId"
                                          onChange={(e) =>
                                            handleProductKpiChildren(
                                              e,
                                              index,
                                              childIndex
                                            )
                                          }
                                          required={true}
                                          disabled={state.loading}
                                          options={options}
                                          onBlur={handleProductKpiLisitng}

                                          className={`single-form-select ${
                                            el.error ? 'error' : ''
                                            }`}
                                        />

                                        {el.error && (
                                          <MessageAlertDiv
                                            message={el.error}
                                            type={'error'}
                                          />
                                        )}
                                      </div>

                                      {renderUserProductKPIValueField(
                                        el.productKpiListingId,
                                        index,
                                        childIndex,
                                        el.productKpiValue
                                      )}
                                      {/* <div >
                                        {
                                          childIndex == 0 ? '' :
                                          <i
                                          className="fa fa-trash mt-3 hand"
                                          onClick={() =>
                                            deleteChildrenKPI(index, childIndex)
                                          }
                                          aria-hidden="true"
                                        ></i>
                                        }
                                     
                                      </div> */}
                                      <div  className="col-md-2">

                                        <i
                                          className="fa fa-trash mt-3 hand"
                                          onClick={() =>
                                            deleteChildrenProductKPI(index, childIndex)
                                          }
                                          aria-hidden="true"
                                        ></i>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              <div className="row">
                                <div className="col-md-12 mt-auto d-flex">
                                  <button
                                    className="btn btn-primary small-btn me-3 btn-outline"
                                    onClick={() => addUserProductKpiChild(index)}
                                    type="button"
                                  >
                                    <i className="fa-solid fa-plus"></i> Add kpi
                                  </button>
                                  <i className="fa fa-trash mt-3 hand" onClick={() => deleteUserProductKPI(index)} aria-hidden="true"></i>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {kpiError && (
                        <MessageAlertDiv message={kpiError} type={'error'} />
                      )}
                      <button
                        className="btn btn-primary btn-outline small-btn"
                        onClick={addUserProductKPI}
                        type="button"
                        disabled={
                          productKpis.length === 3 ||
                          productKpis.some((item) => item.productKpiLevel === null || item.productKpiListingId.some((el)=>!el.productKpiListingId ))
                        }
                      >
                        <i className="fa-solid fa-plus"></i> Add
                      </button>
                    </div>
                  </div>
                  {
                    kpis && kpis.length > 0 ? kpis.map((el, varientIndex) => {
                      return(
                        <EditKpiSection
                        el={el}
                        varientIndex={varientIndex}
                        state={state}
                        kpis = {kpis}
                        setKPIs={setKPIs}
                        handleSelectKPI={handleSelectKPI}
                        handleChildren={handleChildren}
                        renderKPIValueField={renderKPIValueField}
                        deleteChildrenKPI={deleteChildrenKPI}
                        isKpiStateEmpty={isKpiStateEmpty}
                        deleteKPIs={deleteKPIs}
                        addKpiChild={addKpiChild}
                        addKPI={addKPI}
                        kpiError={kpiError}
                        productKPIListingOptions={productKPIListingOptions}
                        handleSelect={handleSelect}
                        productTeamCategoryList={productTeamCategoryList}
                        resetSelectKpisError={resetSelectKpisError}
                        HandleOnBlurKpis={HandleOnBlurKpis}
                        varientsList={varientsList}
                        flavorsList={flavorsList}
                        productVersions={productVersions}
                        isEdit={isEdit}
                        HandleKpiSelector={HandleKpiSelector}
                        resetSelectError={resetSelectError}
                        checkSelectValidation={checkSelectValidation}
                        />
                       
                      )})
                      : ""}
                  <div className="row mb-2 ">
                    <div className="col-sm-12">
                      <button
                        className="btn btn-primary small-btn btn-outline"
                        type="button"
                        onClick={addVariant}
                      >
                        <i className="fa-solid fa-plus"></i> Add Flavour/ Functionality
                      </button>
                    </div>
                  </div>

                  <div className="col-sm-12">
                    <div className="form-outline mb-4 formInput">
                      <label className="form-label" htmlFor="form2Example1">
                        Product Description
                        <b className="text-danger m-lg-1">*</b>
                      </label>
                      <textarea
                        name="product_description"
                        className={`form-control ${
                          state.product_description_error ? 'error' : ''
                          }`}
                        placeholder="Add Description"
                        onChange={handleChange}
                        onFocus={resetErrorMessage}
                        onBlur={checkValidation}
                        disabled={state.loading}
                        maxLength={5000}
                        value={state.product_description}
                        rows={5}
                      />
                      <MessageAlertDiv
                        message={state.product_description_error}
                        type={'error'}
                      />
                    </div>
                  </div>

                  <div className='row'>
                    <div className='col-md-12'>
                      <label htmlFor='Documents' className='d-block'>
                        Document & Images
                      </label>
                      <div className='files-wrap w-100'>
                        {(currentSubFolder && currentFolder) ? (
                          <div className='filedoc-uploader'>
                            <div className='d-flex align-items-center pb-3 mb-4'>
                              <span className="cursor-pointer" onClick={()=>{
                                navigateBack()
                                setOpenCurrentFolder(false)
                                }} aria-hidden="true">
                                <img src={Images.ChevronLeftSvg} className="me-3" alt="" />
                              </span>
                              <h5 className='mb-0' style={{ fontWeight: 'bold' }}>{currentSubFolder}</h5>
                            </div>
                            <div className='uploader-btn text-center'>
                              <FileUploader
                                handleChange={(files: any) => uploadDocument(files, currentFolder.name,currentSubFolder)}
                                name="file"
                                multiple={true}
                                className="form-control w-100"
                                id="formFile"
                                types={[
                                  'doc',
                                  'docx',
                                  'odt',
                                  'pdf',
                                  'rtf',
                                  'txt',
                                  'xls',
                                  'xlsx',
                                  'png',
                                  'jpeg',
                                  'jfif'
                                ]}
                                webkitRelativePath={true}
                              >
                                <div
                                  className="cursor-pointer combineDocument uploadSec d-block w-100"
                                >
                                  <img
                                    className="uploaderfile-img"
                                    src={Images.DocumentCombo}
                                    alt=""
                                  />
                                  <div>
                                    <div className="mt-2">
                                      <p className='mb-0'>Drag and Drop Documents or Image</p>
                                      <span>Extensions allowed are doc, docx, odt,
                                        pdf, rtf, txt, xls, xlsx, jpg, jpeg, jfif.</span>
                                    </div>
                                  </div>
                                </div>
                              </FileUploader>                              
                              <div className="mt-3">
                                <label>Add Web Link:</label>
                                <div className="input-group">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter File Name"
                                    value={webLinkFileName}
                                    onChange={(e) => setWebLinkFileName(e.target.value)}
                                  />
                                  <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter web link"
                                    value={webLink}
                                    onChange={(e) => setWebLink(e.target.value)}
                                  />
                                  <button type="button" className="btn btn-primary" onClick={() => uploadDocumentLink(webLink, webLinkFileName, currentFolder.name, currentSubFolder)}>Add Link</button>
                                </div>
                              </div>
                            </div>
                            <div className='files-stack pt-4 table-responsive' >
                              {
                                [...state.document_files, ...state.existing_documents]?.filter((ele:any)=>{
                                  const valueBeforeSlash = ele?.id ? ele?.file_path?.split('/') : ele?.name?.split('/');
                                      
                                  const changeFileName = valueBeforeSlash[1]?.replace(/_/g, ' ');
                                  if (changeFileName && [currentSubFolder].includes(changeFileName)) {
                                    if (!openCurrentFolder){
                                      setOpenCurrentFolder(true)
                                    }
                                  }
                                })
                              }
                              
                              {
                                openCurrentFolder ? (
                                  <>
                                    <table className='show-docs table table withoutStrips'>
                                      <thead>
                                      <tr>
                                        <th>File</th>
                                        <th>File Name</th>
                                        <th>Upload By</th>
                                        <th>Created Date</th>

                                      </tr>
                                      </thead>
                                      <tbody>
                                      {
                                      state.existing_documents.length > 0 && [...state.document_files, ...state.existing_documents, ...state.document_url].map((el) => {
                                        let isURL = el?.file_path?.includes("https://")
                                        let weblink
                                        if (isURL) {
                                          const startIndex = el.file_path.indexOf("https://") + "https://".length;
                                          weblink = "https://" + el.file_path.substring(startIndex);
                                        }
                                        let userName = "";
                                        if (el?.created_by){
                                          userName = `${el?.user?.first_name} ${el?.user?.last_name}`
                                        } else {
                                          userName = `${authDetails?.firstName} ${authDetails?.lastName}`
                                        }
                                        
                                        const FormatDate = (date:string|null)=>{
                                          return moment(date).format("l")
                                        }
                                        
                                        const valueBeforeSlash = el?.id ? el?.file_path?.split('/') : el?.name?.split('/');
                                        // const valueBeforeSlash = el?.name?.split('/');
                                        if(valueBeforeSlash && valueBeforeSlash.length > 0)
                                        {
                                            const changeFileName = valueBeforeSlash[1]?.replace(/_/g, ' ');
                                            if (changeFileName && [currentSubFolder].includes(changeFileName)) {
                                        
                                          
                                              let date;
                                              if(el?.id){
                                                date = FormatDate(el?.updated_at);
                                                
                                              } else {
                                                date = FormatDate(el?.lastModifiedDate);
                                              }
                                              
                                              return (
                                                <>
                                                  {
                                                    state.existing_document_deleted_ids && state.existing_document_deleted_ids.includes(el?.id) ? (
                                                      null
                                                      ): (
                                                        <tr>
                                                        <td>
                                                          <UploadedDocumentView_table
                                                            existingDocuments={el.id ? [el] : []}
                                                            newDocuments={el.id ? [] : [el]}
                                                            disabled={state.loading}
                                                            deletedIds={el.id ? state.existing_document_deleted_ids : []}
                                                            // deletedIds={state.existingDocumentDeletedIds}
                                                            removeDocument={removeFile}
                                                            isName={true}
                                                            userName={userName}
                                                            isURL={isURL}
                                                            weblink={weblink}
                                                            />
                                                          </td>

                                                          <td>
                                                            {
                                                              isURL?(<a href={weblink} target='_blank'>{el?.id ? el?.file_name ? el?.file_name : el?.file_path : el?.name}</a>):(<span className={`${!el?.id ? "spna_new" : ""}`}>{el?.id ? el?.file_name ? el?.file_name : el?.file_path : el?.name}</span>)
                                                            }
                                                            </td>
                                                          <td>{userName}</td>
                                                          <td>{date}</td>
                                                          
                                                      </tr>

                                                )
                                                  
                                              }
                                                  </>
                                                  
                                                  );
                                            }
                                          }
                                          
                                          return null; // Return null if the condition isn't met
                                        })}


                                      </tbody>
                                    </table>
                                  </>
                                ) : null
                              }


                              {/* <ul className='list-inline image-line'>
                                {state.document_files.map((el) => {
                                  const valueBeforeSlash = el?.name?.split('/');
                                  if(valueBeforeSlash && valueBeforeSlash.length > 0)
                                {
                                    const changeFileName = valueBeforeSlash[1]?.replace(/_/g, ' ');
                                    if (changeFileName && [currentSubFolder].includes(changeFileName)) {
                                      return (
                                        <li className='list-inline-item me-4'>
                                          <UploadedDocumentView
                                            existingDocuments={[]}
                                            newDocuments={[el]}
                                            disabled={state.loading}
                                            // deletedIds={state.existingDocumentDeletedIds}
                                            removeDocument={removeFile}
                                          /></li>
                                      );
                                    }
                                  }
                                  return null; // Return null if the condition isn't met
                                })}
                                { state.existing_documents.length > 0 && state.existing_documents.map((el) => {
                                  const valueBeforeSlash = el?.file_path?.split('/');
                                  if(valueBeforeSlash && valueBeforeSlash.length > 0)
                                {
                                    const changeFileName = valueBeforeSlash[1]?.replace(/_/g, ' ');
                                    if (changeFileName && [currentSubFolder].includes(changeFileName)) {
                                      return (
                                        <li className='list-inline-item me-4'>
                                          <UploadedDocumentView
                                            existingDocuments={[el]}
                                            newDocuments={[]}
                                            disabled={state.loading}
                                            deletedIds={state.existing_document_deleted_ids}
                                            // deletedIds={state.existingDocumentDeletedIds}
                                            removeDocument={removeFile}
                                          />
                                          </li>
                                      );
                                    }
                                  }

                                  return null; // Return null if the condition isn't met
                                })}

                              </ul> */}
                            </div>
                          </div>
                        ) : (currentFolder && (!currentSubFolder && currentFolder.folders.length > 0)) ? (
                          <div className='sub-file-list'>
                            <div className='d-flex align-items-center pb-3 mb-4'>
                              <span className="cursor-pointer" onClick={navigateBack} aria-hidden="true">
                                <img src={Images.ChevronLeftSvg} className="me-3" alt="" />
                              </span>
                              <h5 className='mb-0' style={{ fontWeight: 'bold' }}>{currentFolder.name}</h5>
                            </div>
                            <ul className='list-inline image-line'>
                              {currentFolder.folders.map((subFolder, index) => (
                                <li className='list-inline-item' key={index}>
                                  <div
                                    className='folder position-relative me-3'
                                    onClick={() => handleSubFolderClick(subFolder)}
                                  >
                                    <p className='mb-0'>{subFolder}</p>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <div className='main-file-list'>
                            <ul className='list-inline image-line'>
                              {productFolderStructure.map((mainFolder, index) => (
                                <li className='list-inline-item' key={index}>
                                  <div
                                    className='folder position-relative me-3'
                                    onClick={() => handleFolderClick(mainFolder)}
                                  >
                                    <p className='mb-0'>{mainFolder.name}</p>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* <div className="row docS">
                    {(state.document_files.length > 0 || state.existing_documents.length > 0) && (
                        <div className="col-sm-7">
                            <label htmlFor="Documents">Documents</label>

                            <UploadedDocumentView
                                existingDocuments={state.existing_documents}
                                newDocuments={state.document_files}
                                disabled={state.loading}
                                deletedIds={state.existing_document_deleted_ids}
                                removeDocument={removeFile}
                            />

                        </div>
                    )}
                   { <div className="col-sm-5 form-outline mb-4 position-relative">
                            <label>Documents</label>
                            <div className="dragAndDrop w-100">
                              <FileUploader
                              handleChange={uploadDocument}
                                name="file"
                                multiple={true}
                                className="form-control"
                                id="formFile"
                                types={[
                                  'doc',
                                  'docx',
                                  'odt',
                                  'pdf',
                                  'rtf',
                                  'txt',
                                  'xls',
                                  'xlsx',
                                ]}
                              >
                                <label
                                  className="cursor-pointer  combineDocument uploadSec cursor-pointer"
                                  htmlFor="formFile"
                                >
                                  <img
                                    className="dummy"
                                    src={Images.DocumentCombo}
                                    alt=""
                                  />
                                  <div>
                                    <div className="mt-2">
                                      Drag and drop documents.
                                    </div>
                                    <div>
                                      <span className="">
                                        Extensions allowed are doc, docx, odt,
                                        pdf, rtf, txt, xls and xlsx.
                                      </span>
                                    </div>
                                  </div>
                                </label>
                              </FileUploader>
                            </div>
                          </div> }
                          </div> */}

                  <div className="col-sm-12 mt-2 d-flex justify-content-end w-100 align-items-center flex-wrap">
                    <button
                      onClick={
                        !(
                          location.state && location.state.fromUploadLabelScreen
                        )
                          ? handleUpdateProduct
                          : handleEditIngredientProduct
                      }
                      className="btn-primary  ms-3 mb-2 "
                      disabled={state.updateLoader}
                    >
                      Update
                      <LoaderButtonIcon loading={state.updateLoader} />
                    </button>
                    {!(
                      location.state && location.state.fromUploadLabelScreen
                    ) && (
                        <button
                          onClick={handleEditIngredientProduct}
                          className="btn-outline ms-3 mb-2 "
                          disabled={state.loading}
                        >
                          Edit Ingredients
                          <LoaderButtonIcon loading={state.loading} />
                        </button>
                      )}
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};




export const EditKpiSection = (props:any) =>{
  const {
    el,
    varientIndex,
    state,
    kpis,
    setKPIs,
    handleSelectKPI,
    handleChildren,
    renderKPIValueField,
    deleteChildrenKPI,
    isKpiStateEmpty,
    deleteKPIs,
    addKpiChild,
    addKPI,
    kpiError,
    productKPIListingOptions,
    // handleSelect,
    productTeamCategoryList,
    resetSelectKpisError,
    HandleOnBlurKpis,
    // varientsList,
    // flavorsList
    isEdit,
    productVersions,
    HandleKpiSelector,
    resetSelectError,
    checkSelectValidation

   } = props


   const [varientsList, setVarientList] = useState<any[]>([]);
  const [flavorsList, setFlavorsList] = useState<any[]>([]);
  const [s,setS] = useState(el)

  useEffect(()=>{
    clearProductVarientListDetials()
  },[isEdit])

  useEffect(()=>{
    if (el?.lookup_product_category_id) {
      getProductVarients(el?.lookup_product_category_id,state?.food_category_id,state?.product_category_id);
      if (el?.lookup_product_varient_id){
        getProductFlavors(el?.lookup_product_varient_id)
      }
    }
  },[productVersions, el])

  function clearProductVarientListDetials () {
    setVarientList([]);
    setFlavorsList([])
  }


  const getProductVarients = (categoryId:number, food_categoryId?:number, productCategoryId?:number)=>{
    
    if (productVersions?.length && Number.isInteger(categoryId) && (productCategoryId ? productCategoryId : Number.isInteger(el?.lookup_product_category_id))){
      let varientList:any = [];

      productVersions?.forEach((version:any)=>{
        if (version?.food_category_id == state?.food_category_id && categoryId == version?.product_team_category_id && ( version?.product_category_id ==  productCategoryId )){
           const data = {
            "label": version?.varient_name,
            "value": version?.varient_id,
           }
           let flag = false;
           varientList?.forEach((ele:any)=>{
            if (ele?.value == version?.varient_id){
              flag = true
            }
           })

           if (flag == false){
             varientList.push(data);
           }
        }
      })
      setVarientList(varientList)
    }
  }


  const getProductFlavors = (varient:number)=>{
    
    if (productVersions.length && Number.isInteger(state.food_category_id) &&  Number.isInteger(varient) && +el?.lookup_product_varient_id){
      let flavorList:any = []
      // let product_team_category_list = state?.product_team_category?.map((ele:any)=>ele?.value);
      productVersions?.forEach((version:any)=>{
        if (version?.food_category_id == state.food_category_id && version?.product_team_category_id == el?.lookup_product_category_id && version?.varient_id == varient){
          const data = {
            "label": version?.flavor_name,
            "value": version?.flavor_id,
           }
          flavorList.push(data);

        }
      })
      
      setFlavorsList(flavorList)
    }
  }

  const handleSelect = (value:number, name:string,varientIndex:number) =>{
    HandleKpiSelector(value, name, varientIndex)
    if (name == "lookup_product_category_id") {
      getProductVarients(value,state?.food_category_id,state?.product_category_id);
      setFlavorsList([]);
    }
    if (name == "lookup_product_varient_id") {
      getProductFlavors(Number(value))
    }
  }
  
  return (
    <div className="sensory-container p-3 parent-container mb-3" key={varientIndex}>
    <div className="row">
    <div className="col-sm-6">
  <div className="form-outline mb-4 formInput">
    <label className="form-label" htmlFor="form2Example1">
      Product Team Category
      <b className="text-danger m-lg-1">*</b>
    </label>
    <Select
      value={el?.lookup_product_category_id}
      placeholder={'Select Product Team Category'}
      name="lookup_product_category_id"
      onChange={(e:any)=>{
        handleSelect(e.target.value, e.target.name, varientIndex)   
        // HandleKpiSelector(e.target.value, e.target.name, varientIndex)
        deleteKPIs(varientIndex,undefined,"all")
      }}
      required={true}
      disabled={state.loading}
      options={productTeamCategoryList}
      onFocus={() =>
        // resetSelectKpisError('lookup_product_category_id', varientIndex)
        resetSelectKpisError('lookup_product_category_id', varientIndex)

      }
      onBlur={() =>
        // HandleOnBlurKpis('lookup_product_category_id', varientIndex)
        HandleOnBlurKpis('lookup_product_category_id', varientIndex)

      }
      className={`single-form-select ${el.lookup_product_category_id_error?.length ? 'error' : ''
        }`}
       
    />
    <MessageAlertDiv
      message={el?.lookup_product_category_id_error}
      type={'error'}
    />
  </div>
</div>
      <div className="col-sm-6">
          <div className="form-outline mb-4 formInput">
            <label className="form-label" htmlFor="form2Example1">
            Varient
              <b className="text-danger m-lg-1">*</b>
            </label>
            <Select
              value={el.lookup_product_varient_id}
              placeholder={'Select Product varient'}
              name="lookup_product_varient_id"
              onChange={(e:any)=> {
                handleSelect(e.target.value, e.target.name, varientIndex)   
                // HandleKpiSelector(e.target.value, e.target.name, varientIndex)
                deleteKPIs(varientIndex,undefined,"all")
              }}
              required={true}
              disabled={state.loading}
              options={varientsList}
              onFocus={() =>
                // resetSelectError('lookup_product_varient_id')
                resetSelectKpisError('lookup_product_varient_id', varientIndex)

              }
              onBlur={() =>
                // checkSelectValidation('lookup_product_varient_id')
                HandleOnBlurKpis('lookup_product_varient_id', varientIndex)

              }
              className={`single-form-select ${el?.lookup_product_varient_id_error ? 'error' : ''
                }`}
            />
            <MessageAlertDiv
              message={el?.lookup_product_varient_id_error}
              type={'error'}
            />
          </div>
        </div>
        <div className="col-sm-6">
          <div className="form-outline mb-4 formInput">
            <label className="form-label" htmlFor="form2Example1">
            Flavors
              <b className="text-danger m-lg-1">*</b>
            </label>
            <Select
              value={el.lookup_product_flavor_id}
              placeholder={'Select Product Flavors'}
              name="lookup_product_flavor_id"
              onChange={(e:any)=>{
                handleSelect(e.target.value, e.target.name, varientIndex);
                deleteKPIs(varientIndex,undefined,"all");
              }}
              required={true}
              disabled={state.loading}
              options={flavorsList}
              onFocus={() =>
                // resetSelectError('lookup_product_flavor_id')
                resetSelectKpisError('lookup_product_flavor_id', varientIndex)

              }
              onBlur={() =>
                // checkSelectValidation('lookup_product_flavor_id')
                HandleOnBlurKpis('lookup_product_flavor_id', varientIndex)
              }
              className={`single-form-select ${el?.lookup_product_flavor_id_error ? 'error' : ''
                }`}
            />
            <MessageAlertDiv
              message={el?.lookup_product_flavor_id_error}
              type={'error'}
            />
           
          </div>
        </div>
   

      <div className="col-md-12">
        <div className="form-outline formInput">
          <label className="form-label" htmlFor="form2Example1">
            Variant KPI
          </label>
          {el.variantKpiState && el.variantKpiState.length > 0 && el.variantKpiState.map((val, index) => {
            return (
              <div className="row mb-2 sub-container">
                <div className="col-md-3">
                  <Select
                    value={val.variantKpiLevel}
                    placeholder={'Select KPI'}
                    name="kpi_level"
                    onChange={(e) =>
                      handleSelectKPI(e, index, varientIndex,'variantKpiLevel')
                    }
                    required={true}
                    disabled={state.loading}
                    options={[
                      {
                        label: 'Primary',
                        value: 0,
                      },
                      {
                        label: 'Secondary',
                        value: 1,
                      },
                      {
                        label: 'Tertiary',
                        value: 2,
                      },
                    ].filter((obj) => {
                      const selectedOne = kpis[varientIndex].variantKpiState.find(
                        (kpi) => kpi.variantKpiLevel === obj.value && kpi !== val
                      );
                      return !selectedOne || selectedOne === val;
                    })}
                    className={`single-form-select ${val.variantKpiLevelError ? 'error' : ''
                      }`}
                  />
                  {val.variantKpiLevelError && (
                    <MessageAlertDiv
                      message={val.variantKpiLevelError}
                      type={'error'}
                    />
                  )}
                </div>

                <div className="col-md-9">
                  <div
                    className={`${val.variantKpiListingId.length ? 'kpibox-outer' : ''
                      }`}
                  >
                    {val.variantKpiListingId &&
                      val.variantKpiListingId.map((el, childIndex) => {
                        const prevOptions = val.variantKpiListingId.slice(0, childIndex);
                        const nextOptions = val.variantKpiListingId.slice(childIndex + 1);
                        const options = productKPIListingOptions.filter(option => {
                          const notSelectedInPrev = !prevOptions.some(
                            prevOption => prevOption.variantKpiListingId === option.value
                          );
                          const notSelectedInNext = !nextOptions.some(
                            nextOption => nextOption.variantKpiListingId === option.value
                          );
                          return notSelectedInPrev && notSelectedInNext;
                        });
                        return (
                          <div className="row kpibox">
                            <div className="col-md-5">
                              <Select
                                value={el.variantKpiListingId}
                                placeholder={'Select KPI'}
                                name="variantKpiListingId"
                                onChange={(e) =>
                                  handleChildren(
                                    e, varientIndex, index, childIndex
                                  )
                                }
                                required={true}
                                disabled={state.loading}
                                options={options}
                                // onBlur={handleLisitng}
                                className={`single-form-select ${el.error ? 'error' : ''
                                  }`}
                              />
                              {el.error && (
                                <MessageAlertDiv
                                  message={el.error}
                                  type={'error'}
                                />
                              )}
                            </div>
                            {renderKPIValueField(
                              el.variantKpiListingId,
                              index,
                              childIndex,
                              varientIndex,
                              el.variantKpiValue
                            )}
                            <div className="col-md-2">
                              <i
                                className="fa fa-trash mt-3 hand"
                                onClick={() =>
                                  deleteChildrenKPI(
                                    varientIndex,
                                    index,
                                    childIndex
                                  )
                                }
                                aria-hidden="true"
                              ></i>
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  <div className="row">
                    <div className="col-md-12 mt-auto d-flex">
                      <button
                        className="btn btn-primary small-btn me-3 btn-outline"
                        onClick={() => addKpiChild(varientIndex,index)}
                        type="button"
                      >
                        <i className="fa-solid fa-plus"></i> Add kpi
                      </button>
                      <i
                        className="fa fa-trash mt-3 hand"
                        onClick={() => deleteKPIs(varientIndex,index)}
                        aria-hidden="true"
                      ></i>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {kpiError && (
          <MessageAlertDiv message={kpiError} type={'error'} />
        )}

        <div className="row mb-2 ">
          <div className="col-sm-12">
            <button
              className="btn btn-primary small-btn btn-outline"
              onClick={()=>addKPI(varientIndex)}
              type="button"
              disabled={el.variantKpiState && el.variantKpiState.length === 3 ||
                isKpiStateEmpty(el.variantKpiState)}
            >
              <i className="fa-solid fa-plus"></i> Add
            </button>
          </div>
        </div>
      </div>

    </div>
  </div>
  )
}