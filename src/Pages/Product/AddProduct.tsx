import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';
import Select, {
  MultipleSelect,
  ReactMultiSelectInterface,
  ReactSelectInterface,
} from '../../components/Select';
import _ from 'lodash';
import Switch from 'react-switch';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  AddProductDocuments,
  createProduct,
  getProductCategories,
  pushAlertMessage,
} from '../../slices';
import * as Images from '../../assets/images';
import {
  Base64Image,
  GetCategoryOption,
  GetFoodCategoryOption,
  LoaderButtonIcon,
  MessageAlertDiv,
  GetKpiListing,
} from '../../helper';
import { Tooltip } from '@mui/material';
import { getFoodCategories } from '../../slices/foodCategory';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  createTeamMembers,
  getTeamMemberRoles,
  getUsers,
  productTeamMemberLeadRoleId,
} from '../../slices/productTeamMembers';
import {
  createKPI,
  createSensoryKPI,
  getProductKpi,
  productPrimaryKPIID,
  getSensoryKpi,
} from '../../slices/productKpis';
import { FileUploader } from "react-drag-drop-files";
import { UploadedDocumentView, UploadedDocumentView_table } from './ProductFormulationLogs';
import { productFolderStructure } from '../../utils/constant';
import { getProductVersion } from '../../slices/productVersion';
import moment from 'moment';


interface productStateType {
  image_files: File[];
  image_files_error: string;
  document_url: string[];
  document_files: File[];
  document_files_error: string;
  product_name: string;
  product_name_error: string;
  product_category_id: string;
  product_category_id_error: string;
  product_group: string;
  product_group_error: string;
  food_category_id: string;
  food_category_id_error: string;
  product_description: string;
  product_description_error: string;
  loading: boolean;
  defaultImage: number;
  // teamMembers: { roleId: number; userId: number }[];
  product_team_lead_user_id: number;
  product_team_lead_user_id_error: string;
  is_test: boolean;
  product_varient: any;
  product_varient_error: string;
  product_flavors : any
  product_flavors_error : string;
  product_team_category : any;
  product_team_category_error : string 

}
interface teamMemberStateType {
  roleId: number;
  userId: number[];
}

interface ProductVariantKpiListing {
  variantKpiListingId: string | number | null;
  variantKpiValue: string;
  error?: string;
}

interface ProductVariantKpiStateType {
  variantKpiLevel: string | number | null;
  variantKpiListingId: ProductVariantKpiListing[];
  kpiLevelError?: string;
}

interface ProductVariantKpi {
  variantName: string;
  product_team_category: number|string |null;
  product_varient: number|string | null;
  product_flavors: number|string|null;
  variantKpiState: ProductVariantKpiStateType[];
}

interface SensorykpiStateType {
  label: string;
  value: number;
  id?: number
}


interface ProductVariantKpiState {
  variantkpiLevel: number | null;
  variantkpiListingId: ProductVariantKpiListing[];
}

interface ProductKpiStateType {
  productKpiLevel: number | null;
  productKpiListingId: ProductKpiListingId[];
  productKpiLevelError?: string;
}

interface ProductKpiListingId {
  productKpiListingId: number | null;
  productKpiValue: string;
  error?: string;
}

interface ProductKpiStateType {
  productKpiLevel: number | null;
  productKpiListingId: ProductKpiListingId[];
  productKpiLevelError?: string;
}

interface ProductKpiListingId {
  productKpiListingId: number | null;
  productKpiValue: string;
  error?: string;
}


export interface Folder {
  name: string;
  folders: string[];
}
export const AddProduct = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authDetails = useAppSelector((state) => state.auth.userDetails);

  const [webLink, setWebLink] = useState('');
  const [webLinkFileName, setWebLinkFileName] = useState('');

  const [state, setState] = useState<productStateType>({
    image_files: [],
    defaultImage: 0,
    image_files_error: '',
    document_url:[],
    document_files: [],
    document_files_error: '',
    product_name: '',
    product_name_error: '',
    product_category_id: '',
    product_category_id_error: '',
    product_group: '',
    product_group_error:'',
    food_category_id: '',
    food_category_id_error: '',
    product_description: '',
    product_description_error: '',
    loading: false,
    product_team_lead_user_id: 0,
    product_team_lead_user_id_error: '',
    is_test: false,
    product_varient: '',
    product_varient_error: '',
    product_flavors : '',
    product_flavors_error : '',
    product_team_category:'',
    product_team_category_error:''

  });
  const [teamMembers, setTeamMembers] = useState<teamMemberStateType[]>([]);
  const [userProductKPIs, setUserProductKPIs] = useState<ProductKpiStateType[]>([]);
  const [productKpiError, setProductKpiError] = useState('');
  const [variantKPIs, setVariantKPIs] = useState<ProductVariantKpi[]>([]);
  const [variantKpiError, setVariantKpiError] = useState('');
  // const [kpiErrors, setKpiErrors] = useState([]);
  const [filterSensoryKpi, setFilterSensoryKpi] = useState<SensorykpiStateType[]>([]);
  const [teamMemberError, setTeamMemberError] = useState('');
  const [senSoryError, setSensoryError] = useState('');
  const [sensoryKPI, setSensoryKPIs] = useState<SensorykpiStateType[]>([]);
  const token = useAppSelector((state) => state.auth.userDetails?.token);
  const [companyIds, setCompanyIds] = useState<Users[]>([]);
  const [variants, setVariants] = useState([]);
  const [currentFolder, setCurrentFolder] = useState<Folder | null>(null);
  const [currentSubFolder, setCurrentSubFolder] = useState<string | null>(null);
  const [productTeamCategoryList, setProductTeamCategoryList] = useState<any>([]);
  const [varientsList, setVarientList] = useState<any>([]);
  const [flavorsList, setFlavorsList] = useState<any>([]);
  const [productVersions, setProductVersionsData] = useState<any>([]);
  const [isEdit, setIsEdit] = useState<any>(null);

  useEffect(() => {
    async function GetData() {
      await dispatch(getProductCategories());
      await dispatch(getFoodCategories());
      await dispatch(getTeamMemberRoles());
      await dispatch(getUsers());
      await dispatch(getProductKpi());
      await dispatch(getSensoryKpi());
      await dispatch(getProductVersion())
    }
    GetData();
  }, []);
  const productCategories = useAppSelector(
    (state) => state.productCategories.data
  );
  const foodCategories = useAppSelector((state) => state.foodCategories.data);
  const teamMemberRoles = useAppSelector(
    (state) => state.productTeamMembers.roles
  );
  const productTeamMembers = useAppSelector(
    (state) => state.productTeamMembers.data
  );
  const userCompanyId = useAppSelector(
    (state) => state?.auth?.userDetails);

  useEffect(() => {
    if (productTeamMembers && productTeamMembers.length) {
      if (userCompanyId && userCompanyId.companyId) {
        const findCompanyIduser: Users[] = []
        productTeamMembers.forEach((el: any) => {
          if (el.companyId == userCompanyId.companyId) {
            findCompanyIduser.push(el)
          }

        })
        setCompanyIds(findCompanyIduser)
      } else {
        setCompanyIds(productTeamMembers)
      }
    }
  }, [productTeamMembers])

  const productTeamMembersOptions = GetCategoryOption(companyIds);
  const productTeamMemberRolesOptions = GetCategoryOption(teamMemberRoles);
  const productCategoryOptions = GetCategoryOption(productCategories);
  const foodCategoryOptions = GetFoodCategoryOption(foodCategories);
  const sensoryKpiLisitng = useAppSelector(
    (state) => state.productKpis.sensoryKpiListing
  );
  const kpiListingOptions = GetKpiListing(sensoryKpiLisitng)

  const productVersionsData = useAppSelector((state) => state.productVersion);
  const productKPIs = useAppSelector((state) => state.productKpis.kpiListing);
  const productKPIOptions = GetCategoryOption(productKPIs);
  useEffect(()=>{
    if (productVersionsData?.data?.length){
      setProductVersionsData(productVersionsData?.data)
    }
  },[productVersionsData])
  useEffect(() => {
    if (state.food_category_id) {
      const fitlerList = sensoryKpiLisitng.filter(
        (el: any) => el.food_category_id == state.food_category_id
      );

      const kpiListingOptions = GetKpiListing(fitlerList);

      setFilterSensoryKpi(kpiListingOptions);
      setSensoryKPIs(kpiListingOptions);
    }
  }, [state.food_category_id]);

  const getProductTeamCategory = (categoryId:number, productCategoryId?:number)=>{
    if (productVersions?.length && Number.isInteger(categoryId) ){
      let product_team_category:any = []
      productVersions?.forEach((version:any)=>{
        if (version?.food_category_id == categoryId){
           const data = {
            "label": version?.product_category_name,
            "value": version?.product_category_id,
           }
           let flag = false;
           product_team_category?.forEach((ele:any)=>{
            if (ele?.value == version?.product_category_id){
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

  const getProductVarients = (categoryId:number, productCategoryId?:number, food_categoryId?:number)=>{
    if (productVersions?.length && Number.isInteger(categoryId) && (productCategoryId ? productCategoryId : Number.isInteger(state?.product_category_id))){
      let varientList:any = [];

      

      productVersions?.forEach((version:any)=>{
        if (version?.food_category_id == state?.food_category_id && categoryId == version?.product_category_id && ( productCategoryId ? (version?.product_category_id ==  productCategoryId) : (version?.product_category_id ==  state?.product_category_id))){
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
    
    if (productVersions.length && Number.isInteger(state.food_category_id) &&  Number.isInteger(varient) && state?.product_team_category?.length){
      let flavorList:any = []
      // let product_team_category_list = state?.product_team_category?.map((ele:any)=>ele?.value);
      productVersions?.forEach((version:any)=>{
        if (version?.food_category_id == state.food_category_id && version?.product_category_id == state?.product_category_id && state?.product_team_category == version?.product_category_id && version?.varient_id == varient){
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
      if ([...state.image_files, ...fileData].length > 10) {
        const remainingCount =
          10 - [...state.image_files].length;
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
    //event.target.files = null;
  };

  const removeFile = (fileId: any) => {
    const isURL = fileId.type === 'url';
  
    if (isURL) {
      setState((prevState) => {
        const updatedState = {
            ...prevState,
            document_url: prevState.document_url.filter((url) => url.key !== fileId.key),
        };
        return updatedState;
    });
    } else {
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
  };

  const addTeamMember = () => {
    setTeamMembers([...teamMembers, { roleId: 0, userId: [] }]);
  };

  const addVariant = () => {
    const newVariant = {
      variantName: '',
      product_team_category: null,
      product_team_category_error:'',
      product_varient: null,
      product_varient_error: '',
      product_flavors: null,
      product_flavors_error:'',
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
    setVariantKPIs([...variantKPIs, newVariant]);
  };

  // Function to handle selecting a KPI level
  const handleLevelChange = (e, variantIndex: number) => {
    const { value } = e.target;
    const updatedKPIs = [...variantKPIs];
    updatedKPIs[variantIndex].variantKpiState.push({ variantKpiLevel: value, variantKpiListingId: [] });
    // setKPIs(updatedKPIs);
  };

  const addKPI = (parentIndex:number) => {
    const updatedKpis = [...variantKPIs];
  updatedKpis[parentIndex].variantKpiState.push({
    variantKpiLevel: null,
    variantKpiListingId: [
      {
        variantKpiListingId: null,
        variantKpiValue: '',
        error: '',
      },
    ],
  });
  setVariantKPIs(updatedKpis);
  };



  const deleteTeamMember = (index: number) => {
    const cloned = [...teamMembers];
    cloned.splice(index, 1);
    setTeamMembers(cloned);
  };

  const deleteKPI = (index: number) => {
    const cloned = [...variantKPIs];
    cloned.splice(index, 1);
    setVariantKPIs(cloned);
    // if (!cloned.some(val => (!val.roleId || !val.userId) || (!val.roleId && !val.userId))) {
    //   setKpiError('')
    // }
    setVariantKpiError('');
    
  };

  const addKpiChild = (parentIndex:number, index:number) => {
    const cloned = [...variantKPIs];
    const parent = cloned[parentIndex];
    
    // Ensure variantKpiState[index].kpiListingId exists
    if (!parent.variantKpiState[index].variantKpiListingId) {
      parent.variantKpiState[index].variantKpiListingId = [];
    }
    
    parent.variantKpiState[index].variantKpiListingId.push({
      variantKpiListingId: null,
      variantKpiValue: '',
      error: '',
    });
  
    setVariantKPIs(cloned);
  };

  const removeImage = (key: number) => {
    if (state.defaultImage == key) {
      setState((prevState) => ({ ...prevState, defaultImage: 0 }));
    }
    const image_files = [
      ...state.image_files
        .slice(0, key)
        .concat(...state.image_files.slice(key + 1)),
    ];
    setState((prevState) => ({ ...prevState, image_files: image_files }));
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

  const handleSelect = (e: ReactSelectInterface) => {
    const { name, value } = e.target;
    setState((prevState) => ({
      ...prevState,
      [name]: value,
      [`${name}_error`]: '',
    }));

    if (name == "product_category_id"){
      setState((prevState) => ({...prevState, product_varient: null, product_flavors:null}))
      setVarientList([]);
      setFlavorsList([]);
      deleteVariantDetails()
      if (state?.food_category_id){
        getProductVarients(+state?.food_category_id, +value);
      }
    }
    if (name == "food_category_id"){
      setState((prevState) => ({...prevState, product_team_category: null, product_varient: null, product_flavors:null}))
      setVarientList([]);
      getProductTeamCategory(Number(value))
      setFlavorsList([]);
      deleteVariantDetails()
    }
    if (name == "product_team_category") {
      setState((prevState) => ({...prevState, product_varient: null, product_flavors:null}))
      getProductVarients(value);
      setFlavorsList([]);
    }
    if (name == "product_varient") {
      getProductFlavors(Number(value))
    }

  };

  const handleChangeFlavors = (flavors:any) => {
    setState({...state,product_flavors:flavors?.target?.value})
  }


  const HandleKpiSelector = (value:string,name:string,index:number)=>{
    
    variantKPIs?.forEach((varient:any, i: number)=>{
      if (i == index){ 
        varient[name] = value; 
        varient[`${name}_error`] = null;
      }
    })

    setVariantKPIs(variantKPIs);
  }


  const HandleOnBlurKpis = (name:string,index:number) => {
    
    const updatedVariantKPIs = variantKPIs.map((variant: any, i: number) => {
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
  
    setVariantKPIs(updatedVariantKPIs);

  } 

  const resetSelectKpisError = (name: string,index:number) => {
    variantKPIs?.forEach((varient:any, i: number)=>{
      if (i == index) {
        varient[name] ? varient[`${name}_error`] ='' :null ;
      }
    })

    setVariantKPIs(variantKPIs);
  };


  const HandleClearVariantLists = (clearFunction:any)=> {
    clearFunction()
  } 


  const handleSelectTeam = (e: any, index: number) => {
    setTeamMemberError('');
    const { value, name } = e.target;
    const cloned = [...teamMembers];
    if (name === 'product_team_member_value') {
      if (value.length > 3) {
        setTeamMemberError('There can be max 3 user per-role');
        return;
      }
      cloned.splice(index, 1, {
        roleId: teamMembers[index].roleId,
        userId: value,
      });
    } else {
      cloned[index] = {
        ...cloned[index],
        roleId: value,
      };
    }
    setTeamMembers(cloned);
  };

  const handleSelectKPI = (
    e: ReactSelectInterface,
    kpiIndex: number,
    variantIndex: number
  ) => {
    const { value } = e.target;
    const updatedKpis = [...variantKPIs];
    
    updatedKpis[variantIndex].variantKpiState[kpiIndex].variantKpiLevel = value;
    setVariantKPIs(updatedKpis);
  };

  const handleChildren = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    variantIndex: number,
    kpiIndex: number,
    childIndex: number
  ) => {
    const { value } = e.target;
  const updatedKpis = [...variantKPIs];
  updatedKpis[variantIndex].variantKpiState[kpiIndex].variantKpiListingId[childIndex].variantKpiListingId = value;
  setVariantKPIs(updatedKpis);
  };

  const deleteChildrenKPI = (varientIndex:number,parentIndex: number, childIndex: number) => {
    const cloned = [...variantKPIs];
    cloned[varientIndex].variantKpiState[parentIndex].variantKpiListingId.splice(childIndex, 1);
    setVariantKPIs(cloned);
    setVariantKpiError('');
  };
  const deleteSensoryKPI = (index: number) => {
    const cloned = [...sensoryKPI];
    cloned.splice(index, 1);
    setSensoryKPIs(cloned);
  };
  const handleSensoryKPI = (event: ReactMultiSelectInterface) => {
    const { value } = event.target;
    setSensoryKPIs(value);
    if (value.length) {
      setSensoryError('');
    }

    
  };

  const handleKPIValueChange = (e: React.ChangeEvent<HTMLInputElement>, varientIndex: number, index: number, childIndex: number) => {
    const { value } = e.target;
    const updatedKPIs = [...variantKPIs];
    updatedKPIs[varientIndex].variantKpiState[index].variantKpiListingId[childIndex].variantKpiValue = value;
    setVariantKPIs(updatedKPIs);
  };

  const renderKPIValueField = (
    value: number | null,
    index: number,
    childIndex: number,
    varientIndex: number
  ) => {
    const listed = productKPIs.find((val: any) => val.id === value);
    if (listed && listed.is_quantify) {
      return (
        <div className="col-md-5">
          <input
            value={value?.variantKpiValue}
            style={{ width: '100%' }}
            placeholder="KPI value"
            type="text"
            name="kpiValue"
            onBlur={handleFocus}
            onChange={(e) => handleKPIValueChange(e, varientIndex, index, childIndex)}
          />
        </div>
      );
    }
  };
  const checkValidation = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (!value || value.length === 0) {
      setState((prevState) => ({
        ...prevState,
        [`${name}_error`]: `${name}.required`,
      }));
    }
  };
  const isKpiStateEmpty = (variantKpiState:ProductVariantKpiState[]) => {
    return variantKpiState.some((val) => val.variantkpiLevel === null);
  };
  const handleFocus = (e: any) => {
    const { name, value } = e.target;

    if (name === 'sensoryEvaluationKPI' && value !== '') {
      setSensoryError('');
    }
    const clonedKpis = [...variantKPIs];

    setVariantKPIs(clonedKpis);
  };

  const deleteVariantDetails = ()=> {
    let updatedVariantIndex = [...variantKPIs]; 
  
    updatedVariantIndex.forEach(variant => {
      variant.product_flavors = null;
      variant.product_team_category = null;
      variant.product_varient = null;
        variant.variantKpiState.forEach(item => {
          item.variantKpiLevel = '';
          
            item.variantKpiListingId.forEach(listing => {
                listing.variantKpiValue = ""; 
                listing.variantKpiListingId = ""
            });
        });
    });
    setVariantKPIs([...updatedVariantIndex])
    let randomNum = getRandomNumber(1, 100); 
    setIsEdit(randomNum);

  }

  function getRandomNumber(min:number, max:number) {
    return Math.random() * (max - min) + min;
  }
  

  const deleteKPIs = (varientIndex:number, index:number|undefined, type?:string) => {
      let updatedVariantIndex = [...variantKPIs]; 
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
      
      
      setVariantKPIs(updatedVariantIndex);

  };
  // const handleErrorKpis = (
  //   e: React.ChangeEvent<
  //     HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
  //   >
  // ) => {
  //   const { name, value } = e.target;
  //   const clonedKpis = [...kpis];
  //   for (let i = 0; i < clonedKpis.length; i++) {
  //     if (clonedKpis[i].kpiLevel !== null) {
  //       clonedKpis[i] = { ...clonedKpis[i], kpiLevelError: '' };
  //     }
  //   }
  //   setKPIs(clonedKpis);
  // };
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

  const resetErrorMessage = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name } = e.target;
    setState((prevState) => ({ ...prevState, [`${name}_error`]: '' }));
  };

  const resetSelectError = (name: string) => {
    setState((prevState) => ({ ...prevState, [`${name}_error`]: `` }));
  };

  const checkSelectValidation = (name: string) => {
    if (!state[name] || state[name] === '') {
      setState((prevState) => ({
        ...prevState,
        [`${name}_error`]: `${name}.required`,
      }));
    }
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

  const modifyUrl = (url: any, webLinkFileName:string, newRelativePath: string, currentUrls: any[]): any => {
    const key = currentUrls.length;
    const modifiedUrls = {
      key: key,
      name: `${newRelativePath}/${url}`,
      file_name: webLinkFileName,
      lastModified: new Date().getTime(),
      lastModifiedDate: new Date(),
      type: 'url',
    };
    return modifiedUrls;
};

  const uploadDocumentLink = (link: string, webLinkFileName: string, mainFolder: string, subFolder: string) => {
    const httpsRegex = /^https:\/\//i;
    const modifiedLink = modifyUrl(link, webLinkFileName, `${mainFolder.replace(/\s+/g, '_')}/${subFolder.replace(/\s+/g, '_')}`, state.document_url);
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

  const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (validate()) {
      const {
        image_files,
        product_name,
        product_group,
        product_category_id,
        food_category_id,
        product_description,
        is_test,
        document_files,
        document_url,
        product_varient,
        product_flavors
      } = state;
      const formData = new FormData();
      formData.append('product_name', product_name.trim());
      formData.append('product_group', product_group.trim());
      formData.append('product_category_id', product_category_id);
      formData.append('food_category_id', food_category_id);
      formData.append('is_test', JSON.stringify(is_test));
      formData.append('product_description', product_description.trim());
      formData.append('product_varient_id',  product_varient);
      formData.append('product_flavor_id',  product_flavors);
      image_files &&
        _.map(image_files, async (imageFile: File, index: number) => {
          if (index === state.defaultImage) {
            formData.append(`default_image`, imageFile);
          } else {
            formData.append(`images${index + 1}`, imageFile);
          }
        });
      await setState((prevState) => ({ ...prevState, loading: true }));
      await dispatch(
        createProduct(formData, async (status, response) => {
          if (!status) {
            response.errors &&
              _.map(response.errors, (error) => {
                setState((prevState) => ({
                  ...prevState,
                  [`${error.param}_error`]: error.msg,
                }));
              });
          } else {
            const encryptId = +response.data.id;
            // now save the teams
            const rolesAndIds: {
              team_member_role_id: number;
              user_id: number;
            }[] = [];
            teamMembers.forEach((element) => {
              const { roleId, userId } = element;
              userId.forEach((user) => {
                rolesAndIds.push({
                  team_member_role_id: roleId,
                  user_id: user.value,
                });
              });
            });
            const teamData = {
              teamMembers: [
                {
                  team_member_role_id: productTeamMemberLeadRoleId,
                  user_id: state.product_team_lead_user_id,
                },
                ...rolesAndIds,
              ],
              user_product_id: response.data.id,
            };
            await dispatch(
              createTeamMembers(teamData, async (status, memResponse) => {
                //need to do code for the chat group
                const socketUrl = process.env.SOCKET_URL;
                const socketConnection = io(`${socketUrl}`, {
                  transports: ['websocket'],
                  query: { token: token },
                });

                const variantKpiIds: any = [];
                variantKPIs.forEach((item) => {
                  const variantName = item?.variantName;
                  const product_team_category_id = item?.product_team_category;
                  const product_varient = item?.product_varient;
                  const product_flavors = item?.product_flavors;
                  item.variantKpiState.forEach((state) => {
                    state.variantKpiListingId.forEach((listing) => {
                      variantKpiIds.push({
                        variantName: variantName,
                        product_team_category_id,
                        product_varient,
                        product_flavors,
                        user_product_kpi_lookup_id: listing.variantKpiListingId,
                        kpi_level: state.variantKpiLevel,
                        kpi_value: listing.variantKpiValue
                      });
                    });
                  });
                });
                const userProductKpiIds: any = [];
                userProductKPIs.forEach((item) => {
                    item.productKpiListingId.forEach((listing) => {
                      userProductKpiIds.push({
                        user_product_kpi_lookup_id: listing.productKpiListingId,
                        kpi_level: item.productKpiLevel,
                        kpi_value: listing.productKpiValue
                      });
                  });
                });
                const kpiData = {
                  kpi: [...variantKpiIds, ...userProductKpiIds],
                  user_product_id: response.data.id,
                };

                const sensoryKPIData =
                  sensoryKPI &&
                  sensoryKPI.map((val) => {
                    return {
                      user_product_id: response.data.id,
                      sensory_evaluation_kpi_id: parseInt(val.value),
                    };
                  });
                if (sensoryKPIData.length) {
                  await dispatch(
                    createSensoryKPI(
                      { sensoryEvaluations: sensoryKPIData },
                      (status, kpiResponse) => { }
                    )
                  );
                }

                if (state.document_url.length || document_files.length) {
                  const productDocFormData = new FormData();
                  if(state.document_url.length){
                    let productDocURL:any = []
                    _.map(state.document_url, async (documentFile: string, index: number) => {
                      productDocURL.push(documentFile)
                      // productDocFormData.append(`documents/${documentFile.name}/${index + 1}`, documentFile);
                    });
                    productDocFormData.append("productDocURL", JSON.stringify(productDocURL));
                  }
                  if(state.document_files.length){
                    _.map(document_files, async (documentFile: File, index: number) => {
                      // Append the file to FormData with the entire path included
                      productDocFormData.append(`documents/${documentFile.name}/${index + 1}`, documentFile);
                      });
                }

                  await dispatch(
                    AddProductDocuments({
                      id: response.data.id,
                      documentParams: productDocFormData,
                    }, false, (productDocResponse: any) => {
                    })
                  );
                }

                if(variantKpiIds.length || userProductKpiIds.length)
                {
                 await dispatch(
                   createKPI(kpiData, (status, kpiResponse) => {
                     navigate(`/uploadLabel/${encryptId}`);
                   })
                 );
                }else{
                 navigate(`/uploadLabel/${encryptId}`)
                }
              })
            );
          }
        })
      );
      await setState((prevState) => ({ ...prevState, loading: false }));
    }
  };

  const markDefaultImage = (id: number) => {
    setState((prevState) => ({ ...prevState, defaultImage: id }));
  };

  const handleIsTestSwitch = (isTested: boolean) => {
    setState((prevState) => ({ ...prevState, is_test: isTested }));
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
    }));
    setTeamMemberError('');
    setVariantKpiError('');
    setSensoryError('');
    // sensory kpi errors

    // if(!sensoryKPI.length)
    // {
    //   setSensoryError('sensory evaluation required')
    //   error=true
    // }
    if (state.product_name.trim() === '') {
      setState((prevState) => ({
        ...prevState,
        product_name_error: 'product_name.required',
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
    if (state.product_group === '' ) {
      setState((prevState) => ({
        ...prevState,
        product_group_error: 'product_group_error.required',
      }));
      error = true;
    }
    if (state.product_category_id === '' && state.product_group === 'foodscience') {
      setState((prevState) => ({
        ...prevState,
        product_category_id_error: 'product_category_id.required',
      }));
      error = true;
    }
    if (state.food_category_id === '' && state.product_group === 'foodscience') {
      setState((prevState) => ({
        ...prevState,
        food_category_id_error: 'food_category_id.required',
      }));
      error = true;
    }
    if (state.product_description.trim() === '') {
      setState((prevState) => ({
        ...prevState,
        product_description_error: 'product_description.required',
      }));
      error = true;
    }
    if (!state.image_files?.length && state.product_group === 'foodscience') {
      setState((prevState) => ({
        ...prevState,
        image_files_error: 'imageFile.required',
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

    if (variantKPIs?.length) {
      variantKPIs?.forEach((ele:any, kpiIndex:number) => {
          if (!ele.product_team_category) {
              ele.product_team_category_error = "product_team_category.required";
              error = true;
          }
          if (!ele.product_varient) {
              ele.product_varient_error = "product_varient.required";
              error = true;

          }
          if (!ele.product_flavors) {
              ele.product_flavors_error = "product_flavors.required";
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
    }*/

    return !error;
  };
  const validateFolderCheck = (folder: Folder) => {
    return Object.keys(folder).length
  }


  const handleErrorProductKpis = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    const clonedKpis = [...userProductKPIs];
    for (let i = 0; i < clonedKpis.length; i++) {
      if (clonedKpis[i].productKpiLevel !== null) {
        clonedKpis[i] = { ...clonedKpis[i], productKpiLevelError: '' };
      }
    }
    setUserProductKPIs(clonedKpis);
  };


  const addProductKPI = () => {
    setUserProductKPIs([
      ...userProductKPIs,
      {
        productKpiLevel: null,
        productKpiListingId: [
          {
            productKpiListingId: null,
            productKpiValue: '',
            error: '',
          },
        ],
      },
    ]);
  };

  const deleteProductKPI = (index: number) => {
    const cloned = [...userProductKPIs];
    cloned.splice(index, 1);
    setUserProductKPIs(cloned);
    // if (!cloned.some(val => (!val.roleId || !val.userId) || (!val.roleId && !val.userId))) {
    //   setKpiError('')
    // }
    setProductKpiError('');
    
  };

  const addProductKpiChild = (parentIndex: number) => {
    const cloned = [...userProductKPIs];
    const parent = cloned[parentIndex];
    const child = {
      productKpiListingId: 0,
      productKpiValue: '',
      error: '',
    };
    if (!parent.productKpiListingId) {
      parent.productKpiListingId = [];
    }
    parent.productKpiListingId.push(child);

    setUserProductKPIs(cloned);
  };

  const deleteProductKpiChildrenKPI = (parentIndex: number, childIndex: number) => {
    const cloned = [...userProductKPIs];
    cloned[parentIndex].productKpiListingId.splice(childIndex, 1);
    setUserProductKPIs(cloned);
    setProductKpiError('');
  };

  const renderProductKPIValueField = (
    value: number | null,
    index: number,
    childIndex: number
  ) => {
    const listed = productKPIs.find((val: any) => val.id === value);
    if (listed && listed.is_quantify) {
      return (
        <div className="col-md-5">
          <input
            value={value?.productKpiValue}
            style={{ width: '100%' }}
            placeholder="KPI value"
            type="text"
            name="productKpiValue"
            onBlur={handleFocus}
            onChange={(e) => handleProductKpiChildren(e, index, childIndex)}
          />
        </div>
      );
    }
  };

  const handleProductKpiLisitng = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    const clonedKpis = [...userProductKPIs];

    for (let i = 0; i < clonedKpis.length; i++) {
      for (let j = 0; j < clonedKpis[i].productKpiListingId.length; j++) {
        if (userProductKPIs[i].productKpiListingId[j].productKpiListingId !== null) {
          userProductKPIs[i].productKpiListingId[j].error = '';
        }
      }
    }

    setUserProductKPIs(clonedKpis);
  };

  const handleProductKpiChildren = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    parentIndex: number,
    childIndex: number
  ) => {
    // Extract the 'name' and 'value' from the event target
    const { name, value } = e.target;
    // Create a shallow clone of the 'userProductKPIs' array
    // const cloned: {
    //   kpiLevel: number;
    //   kpiListingId: { kpiListingId: number ; kpiValue: string ; error:string }[];
    // }[] = [...userProductKPIs];
    const cloned: ProductKpiStateType[] = [...userProductKPIs];

    // Update the specific child element within the cloned array
    cloned[parentIndex].productKpiListingId[childIndex] = {
      ...cloned[parentIndex].productKpiListingId[childIndex],
      [name]: value,
      error: '',
    };

    // Update the state with the cloned array
    setUserProductKPIs(cloned);
  };

  const productGroupOptions = [
    { label: 'FoodScience', value: 'foodscience' },
    { label: 'Cosmetics', value: 'cosmetics' },
  ];
  const handleSelectProductKPI = (
    e: ReactSelectInterface,
    index: number,
    field: string
  ) => {
    const { value } = e.target;
    const cloned = [...userProductKPIs];
    setProductKpiError('');
    // if (field === 'kpiListingId') {
    //   const listed = productKPIs.find((val: any) => val.id === value);
    //   if (listed && !listed.is_quantify) {
    //     cloned[index] = {
    //       ...cloned[index],
    //       kpiValue: '',
    //     };
    //   }
    // }

    // Update the specific kpis index element within the cloned array
    cloned[index] = {
      ...cloned[index],
      [field]: value,
      productKpiLevelError: '',
    };
    // Update the state with the cloned array
    setUserProductKPIs(cloned);
  };

  const { image_files } = state;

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
              <h2>Add Product</h2>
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
                          placeholder="Enter Product Label Name"
                          className={`form-control ${state.product_name_error ? 'error' : ''
                            }`}
                          name="product_name"
                          required={true}
                          maxLength={50}
                          disabled={state.loading}
                          onFocus={resetErrorMessage}
                          onBlur={checkValidation}
                          onChange={handleChange}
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
                          placeholder={'Select Product Group'}
                          name="product_group"
                          onChange={handleSelect}
                          required={true}
                          disabled={state.loading}
                          options={productGroupOptions}
                          onFocus={() =>
                            resetSelectError('product_group')
                          }
                          onBlur={() =>
                            checkSelectValidation('product_group')
                          }
                          className={`single-form-select ${state.product_group_error ? 'error' : ''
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
                          placeholder={'Select Product Category'}
                          name="product_category_id"
                          onChange={handleSelect}
                          required={true}
                          disabled={state.loading}
                          options={productCategoryOptions}
                          onFocus={() =>
                            resetSelectError('product_category_id')
                          }
                          onBlur={() =>
                            checkSelectValidation('product_category_id')
                          }
                          className={`single-form-select ${state.product_category_id_error ? 'error' : ''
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
                          placeholder={'Select Food Category'}
                          name="food_category_id"
                          onChange={handleSelect}
                          required={true}
                          disabled={state.loading}
                          options={foodCategoryOptions}
                          onFocus={() => resetSelectError('food_category_id')}
                          onBlur={() =>
                            checkSelectValidation('food_category_id')
                          }
                          className={`single-form-select ${state.food_category_id_error ? 'error' : ''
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
                          Team Lead
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        <Select
                          value={state.product_team_lead_user_id}
                          placeholder={'Select Product Lead'}
                          name="product_team_lead_user_id"
                          onChange={handleSelect}
                          required={true}
                          disabled={state.loading}
                          options={productTeamMembersOptions}
                          onFocus={() =>
                            resetSelectError('product_team_lead_user_id')
                          }
                          onBlur={() =>
                            checkSelectValidation('product_team_lead_user_id')
                          }
                          className={`single-form-select ${state.product_team_lead_user_id_error ? 'error' : ''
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
                <div className="col-sm-5 uploadImage uploadImage1">
                  <div className="w-100 Upimg"
                  onDrop={handleDrop} 
                  onDragOver={handleDragOver} 
                  onDragEnter={handleDragEnter} 
                  onDragLeave={handleDragLeave}>
                    <input
                      className="form-control"
                      type="file"
                      value=""
                      accept={'image/png, image/jpg, image/jpeg, image/webp'}
                      multiple={true}
                      disabled={state.loading}
                      id="formFile"
                      onChange={uploadImage}
                    />
                    {!(image_files && image_files.length !== 0) ? (
                      <>
                        <label
                          className={`multipleUpload uploadSec ${state.image_files_error ? 'error' : ''
                            } uploadBtn1 cursor-pointer`}
                          htmlFor="formFile"
                        >
                          <img className="dummy" src={Images.DummySvg} alt="" />
                          <div>
                            <span className="mt-2">UPLOAD PHOTOS</span>
                          </div>
                        </label>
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
                          {image_files &&
                            _.map(image_files, (image, key) => (
                              <div className="col-sm-4" key={key}>
                                <div className="multiImg">
                                  <Base64Image
                                    className="fullImg"
                                    src={image}
                                  />
                                  {!state.loading && (
                                    <>
                                      {state.defaultImage == key ? (
                                        <label
                                          htmlFor="test1"
                                          className="markDefaultBtn default-marked"
                                          aria-hidden="true"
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
                                            className="markDefaultBtn"
                                            onClick={() =>
                                              markDefaultImage(key)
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
                                          onClick={() => removeImage(key)}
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
                            ))}
                          {image_files.length < 10 && !state.loading && (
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
                            <div className="row ">
                              <div className="col-md-5">
                                <Select
                                  value={val.roleId}
                                  placeholder={'Select Role'}
                                  name="product_team_member_role"
                                  onChange={(e) => handleSelectTeam(e, index)}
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
                                  className={`single-form-select ${state.food_category_id_error ? 'error' : ''
                                    }`}
                                />
                              </div>
                              <div className="col-md-5">
                                {/* <Select
                                value={val.userId}
                                placeholder={'Select Member'}
                                name="product_team_member_role"
                                onChange={(e) => handleSelectTeam(e, index, 'userId')}
                                required={true}
                                disabled={state.loading}
                                options={productTeamMembersOptions}
                                className={`single-form-select ${state.food_category_id_error ? 'error' : ''
                                  }`}
                              /> */}

                                <MultipleSelect
                                  disabled={state.loading}
                                  placeholder={'Add Members'}
                                  name={'product_team_member_value'}
                                  className={'multi-select-tag'}
                                  onChange={(e) =>
                                    handleSelectTeam(e, index)
                                  }
                                  selected={val.userId}
                                  options={productTeamMembersOptions}
                                />
                              </div>
                              <div className="col-md-2">
                                <i
                                  className="fa fa-trash mt-3 hand"
                                  onClick={() => deleteTeamMember(index)}
                                  aria-hidden="true"
                                ></i>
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
                          teamMembers.some(
                            (val) =>
                              !val.roleId ||
                              !val.userId ||
                              (!val.roleId && !val.userId)
                          )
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
                      </label>
                      <div className="col-md-4">
                        <MultipleSelect
                          isClearable={false}
                          disabled={state.loading}
                          placeholder={'Add Sensory Evaluation'}
                          name={'kpi_Listing'}
                          className={`multi-select-tag ${senSoryError ? 'error' : ''
                            }`}
                          onChange={handleSensoryKPI}
                          selected={state.product_group=='foodscience'?filterSensoryKpi:sensoryKPI.map((val: any) => {
                            return {
                              value: val.value,
                              label: val.label,
                              id: val.id,
                            };
                          })}
                          options={state.product_group=='foodscience'?[]:kpiListingOptions}
                        // options={filterSensoryKpi}
                        />
                      </div>
                      {senSoryError && (
                        <MessageAlertDiv
                          message={senSoryError}
                          type={'error'}
                        />
                      )}
                    </div>
                  </div>

                  <div className="col-sm-12">
                    <div className="form-outline formInput">
                      <label className="form-label" htmlFor="form2Example1">
                        Product KPIs
                      </label>

                      {userProductKPIs.map((val, index) => {
                        return (
                          <div className="row mb-2 sensory-container">
                            <div className="col-md-3">
                              <Select
                                value={val.productKpiLevel}
                                placeholder={'Select KPI'}
                                name="productKpiLevel"
                                onChange={(e) =>
                                  handleSelectProductKPI(e, index, 'productKpiLevel')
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
                                  const selectedOne = userProductKPIs.find(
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
                              <div
                                className={`${
                                  val.productKpiListingId.length ? 'kpibox-outer' : ''
                                }`}
                              >
                                {val.productKpiListingId &&
                                  val.productKpiListingId.map((el, childIndex) => {
                                    const prevOptions = val.productKpiListingId.slice(
                                      0,
                                      childIndex
                                    );
                                    const nextOptions = val.productKpiListingId.slice(
                                      childIndex + 1
                                    );
                                    const options = productKPIOptions.filter(
                                      (option) => {
                                        const notSelectedInPrev =
                                          !prevOptions.some(
                                            (prevOption) =>
                                              prevOption.productKpiListingId ===
                                              option.value
                                          );
                                        const notSelectedInNext =
                                          !nextOptions.some(
                                            (nextOption) =>
                                              nextOption.productKpiListingId ===
                                              option.value
                                          );
                                        return (
                                          notSelectedInPrev && notSelectedInNext
                                        );
                                      }
                                    );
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
                                        {renderProductKPIValueField(
                                          el.productKpiListingId,
                                          index,
                                          childIndex
                                        )}
                                        <div className="col-md-2">
                                          <i
                                            className="fa fa-trash mt-3 hand"
                                            onClick={() =>
                                              deleteProductKpiChildrenKPI(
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
                                    onClick={() => addProductKpiChild(index)}
                                    type="button"
                                  >
                                    <i className="fa-solid fa-plus"></i> Add kpi
                                  </button>
                                  <i
                                    className="fa fa-trash mt-3 hand"
                                    onClick={() => deleteProductKPI(index)}
                                    aria-hidden="true"
                                  ></i>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {productKpiError && (
                      <MessageAlertDiv message={productKpiError} type={'error'} />
                    )}

                    <div className="row mb-2 ">
                      <div className="col-sm-12">
                        <button
                          className="btn btn-primary small-btn btn-outline"
                          onClick={addProductKPI}
                          type="button"
                          disabled={
                            userProductKPIs.length === 3 ||
                            userProductKPIs.some(
                              (item) =>
                                item.productKpiLevel === null ||
                                item.productKpiListingId.some((el) => !el.productKpiListingId)
                            )
                          }
                        >
                          <i className="fa-solid fa-plus"></i> Add
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {
                    variantKPIs.map((el, varientIndex) => {
                      return(
                        <AddKpisSection 
                          el={el}
                          varientIndex={varientIndex} 
                          state = {state}
                          productVersions={productVersions}
                          productTeamCategoryList={productTeamCategoryList}
                          variantKPIs={variantKPIs}
                          setVariantKPIs={setVariantKPIs}
                          deleteKPIs={deleteKPIs}
                          HandleKpiSelector={HandleKpiSelector}
                          resetSelectError={resetSelectError}
                          checkSelectValidation={checkSelectValidation}
                          handleSelectKPI={handleSelectKPI}
                          productKPIOptions={productKPIOptions}
                          handleChildren={handleChildren}
                          renderKPIValueField={renderKPIValueField}
                          deleteChildrenKPI={deleteChildrenKPI}
                          variantKpiError={variantKpiError}
                          addKpiChild={addKpiChild}
                          addKPI={addKPI}
                          isKpiStateEmpty={isKpiStateEmpty} 
                          HandleClearVariantLists={HandleClearVariantLists}
                          isEdit={isEdit}
                          HandleOnBlurKpis={HandleOnBlurKpis}
                          resetSelectKpisError={resetSelectKpisError}
                        />
                    )})
                  }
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
                                className={`form-control ${state.product_description_error ? 'error' : ''
                                  }`}
                                placeholder="Add Description"
                                onChange={handleChange}
                                disabled={state.loading}
                                onFocus={resetErrorMessage}
                                onBlur={checkValidation}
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
                          {/* //Doc-uploader section*/}
                          <div className='row'>
                            <div className='col-md-12'>
                              <label htmlFor='Documents' className='d-block'>
                                Document & Images
                              </label>
                              <div className='files-wrap w-100'>
                                {(currentSubFolder && currentFolder && validateFolderCheck(currentFolder)) ? (
                                  <div className='filedoc-uploader'>
                                    <div className='d-flex align-items-center pb-3 mb-4'>
                                      <span className="cursor-pointer" onClick={navigateBack} aria-hidden="true">
                                        <img src={Images.ChevronLeftSvg} className="me-3" alt="" />
                                      </span>
                                      <h5 className='mb-0' style={{ fontWeight: 'bold' }}>{currentSubFolder}</h5>
                                    </div>
                                    <div className='uploader-btn text-center'>
                                      <FileUploader
                                        handleChange={(files: any) => uploadDocument(files, currentFolder.name, currentSubFolder)}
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
                                          // 'doc',
                                          // 'docx',
                                          // 'odt',
                                          // 'pdf',
                                          // 'rtf',
                                          // 'txt',
                                          // 'xls',
                                          // 'xlsx',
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
                                                pdf, rtf, txt, xls, xlsx, png, jpeg, jfif.</span>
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
                                          <button type="button" className="btn btn-primary" 
                                          onClick={() => uploadDocumentLink(webLink, webLinkFileName, currentFolder.name, currentSubFolder)}
                                          >Add Link</button>
                                        </div>
                                      </div>
                                    </div>                                    
                                    <table className='show-docs table table withoutStrips'>
                                      <thead>
                                        <tr>
                                          <th>File</th>
                                          <th>File Name</th>
                                          <th>Uploaded By</th>
                                          <th>Created Date</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {
                                        [...state.document_files, ...state.document_url].map((el, index) => {
                                            const isURL = el?.name?.includes("https://");
                                            let weblink = "";
                                            if (isURL) {
                                              const startIndex = el.name.indexOf("https://") + "https://".length;
                                              weblink = "https://" + el.name.substring(startIndex);
                                            }
                                            const userName = el?.created_by ? `${el?.user?.first_name} ${el?.user?.last_name}` : `${authDetails?.firstName} ${authDetails?.lastName}`;
                                            const FormatDate = (date: string | null) => moment(date).format("l");
                                            const valueBeforeSlash = el?.id ? el?.name?.split('/') : el?.name?.split('/');
                                            if (valueBeforeSlash && valueBeforeSlash.length > 0) {
                                              const changeFileName = valueBeforeSlash[1]?.replace(/_/g, ' ');
                                              if (changeFileName && [currentSubFolder].includes(changeFileName)) {
                                                const date = el?.id ? FormatDate(el?.updated_at) : FormatDate(el?.lastModifiedDate);
                                                return (
                                                  <tr key={index}>
                                                    <td>
                                                      <UploadedDocumentView_table
                                                        existingDocuments={el.id ? [el] : []}
                                                        newDocuments={el.id ? [] : [el]}
                                                        disabled={state.loading}
                                                        removeDocument={removeFile}
                                                        isName={true}
                                                        userName={userName}
                                                        isURL={isURL}
                                                        weblink={weblink}
                                                      />
                                                    </td>
                                                    <td>
                                                      {isURL ? (
                                                        <a href={weblink} target='_blank' rel='noopener noreferrer'>{el?.file_name ? el?.file_name || el?.file_path : el?.name}</a>
                                                      ) : (
                                                        <span className={`${!el?.id ? "spna_new" : ""}`}>{el?.id ? el?.file_name || el?.file_path : el?.name}</span>
                                                      )}
                                                    </td>
                                                    <td>{userName}</td>
                                                    <td>{date}</td>
                                                  </tr>
                                                );
                                              }
                                            }
                                            return null;
                                          })
                                        }
                                      </tbody>
                                    </table>
                                  </div>
                                ) : (currentFolder && (!currentSubFolder && currentFolder.folders.length > 0)) ? (
                                  <div className='sub-file-list'>
                                    <div className='d-flex align-items-center pb-3 mb-4'>
                                      <span className="cursor-pointer" onClick={navigateBack} aria-hidden="true">
                                        <img src={Images.ChevronLeftSvg} className="me-3" alt="" />
                                      </span>
                                      <h5 className='mb-0' style={{ fontWeight: 'bold' }}>{currentFolder.name}</h5>
                                    </div>
                                    <ul className='list-inline'>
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
                                    <ul className='list-inline'>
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
                          {/* //Doc-uploader section */}




                          {/* <div className="row docS">
                    {state.document_files.length > 0 && (
                      <div className="col-sm-7">
                        <label htmlFor="Documents">Documents</label>

                        <UploadedDocumentView
                          existingDocuments={[]}
                          newDocuments={state.document_files}
                          disabled={state.loading}
                          // deletedIds={state.existingDocumentDeletedIds}
                          removeDocument={removeFile}
                        />

                      </div>
                    )}
                    {<div className="col-sm-5 form-outline mb-4 position-relative">
                      <label>DocumentsPPP</label>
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
                    </div>}
                  </div> */}


                          <div className="col-sm-12 mt-2 d-flex justify-content-end w-100 align-items-center flex-wrap">
                            <button
                              className="btn-primary"
                              type={'submit'}
                              disabled={state.loading}
                              onClick={handleSubmit}
                            >
                              Next
                              <LoaderButtonIcon loading={state.loading} />
                            </button>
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


export const AddKpisSection = (props:any) => {

  const {el,
    varientIndex,
    state,
    productVersions,
    productTeamCategoryList,
    variantKPIs,
    setVariantKPIs,
    deleteKPIs,
    HandleKpiSelector,
    resetSelectError,
    checkSelectValidation,
    handleSelectKPI,
    productKPIOptions,
    handleChildren,
    renderKPIValueField,
    deleteChildrenKPI,
    variantKpiError,
    addKpiChild,
    addKPI,
    isKpiStateEmpty, 
    HandleClearVariantLists,
    isEdit,
    HandleOnBlurKpis,
    resetSelectKpisError } = props
    
  const [varientsList, setVarientList] = useState<any[]>([]);
  const [flavorsList, setFlavorsList] = useState<any[]>([]);
  const [s,setS] = useState(el)

  useEffect(()=>{
    clearProductVarientListDetials()
  },[isEdit])

  function clearProductVarientListDetials () {
    setVarientList([]);
    setFlavorsList([])
  }


  const getProductVarients = (categoryId:number, productCategoryId?:number, food_categoryId?:number)=>{
    if (productVersions?.length && Number.isInteger(categoryId) && (productCategoryId ? productCategoryId : Number.isInteger(el?.product_team_category))){
      let varientList:any = [];

      productVersions?.forEach((version:any)=>{
        if (version?.food_category_id == state?.food_category_id && categoryId == version?.product_category_id && ( productCategoryId ? (version?.product_category_id ==  productCategoryId) : (version?.product_category_id ==  el?.product_team_category))){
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
   
    if (productVersions.length && Number.isInteger(state.food_category_id) &&  Number.isInteger(varient) && +el?.product_team_category){
      let flavorList:any = []
      // let product_team_category_list = state?.product_team_category?.map((ele:any)=>ele?.value);
      productVersions?.forEach((version:any)=>{
        if (version?.food_category_id == state.food_category_id && version?.product_category_id == el?.product_team_category && version?.varient_id == varient){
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
    if (name == "product_team_category") {
      getProductVarients(value);
      setFlavorsList([]);
    }
    if (name == "product_varient") {
      getProductFlavors(Number(value))
    }
  }


  // const checkSelectValidationErrors = (name: string) => {
  //   if (![name] || el[name] === '') {
  //     setVariantKPIs((prevState) => ({
  //       ...prevState,
  //       [`${name}_error`]: `${name}.required`,
  //     }));
  //   }
  // };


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
      value={el?.product_team_category}
      placeholder={'Select Product Team Category'}
      name="product_team_category"
      onChange={(e:any)=>{
        handleSelect(e.target.value, e.target.name, varientIndex)   
        // HandleKpiSelector(e.target.value, e.target.name, varientIndex)
        deleteKPIs(varientIndex,undefined,"all")
      }}
      required={true}
      disabled={state.loading}
      options={productTeamCategoryList}
      onFocus={() =>
        resetSelectKpisError('product_team_category', varientIndex)
      }
      onBlur={() =>
        HandleOnBlurKpis('product_team_category', varientIndex)
      }
      className={`single-form-select ${el.product_team_category_error?.length ? 'error' : ''
        }`}
       
    />
    <MessageAlertDiv
      message={el.product_team_category_error}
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
      value={el?.product_varient}
      placeholder={'Select Product varient'}
      name="product_varient"
      onChange={(e:any)=> {
        handleSelect(e.target.value, e.target.name, varientIndex)   
        // HandleKpiSelector(e.target.value, e.target.name, varientIndex)
        deleteKPIs(varientIndex,undefined,"all")
      }}
      required={true}
      disabled={state.loading}
      options={varientsList}
      onFocus={() =>
        resetSelectKpisError('product_varient', varientIndex)
      }
      onBlur={() =>
        HandleOnBlurKpis('product_varient', varientIndex)
      }
      className={`single-form-select ${el.product_varient_error?.length ? 'error' : ''
        }`}
    />
    <MessageAlertDiv
      message={el.product_varient_error}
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
      // value={state.product_flavors}
      value={el.product_flavors}
      placeholder={'Select Product Flavors'}
      // name="product_flavors"
      name={'product_flavors'}
      onChange={(e:any)=>{
        handleSelect(e.target.value, e.target.name, varientIndex);
        deleteKPIs(varientIndex,undefined,"all");
      }}
      required={true}
      disabled={state.loading}
      options={flavorsList}
      onFocus={() =>
        resetSelectKpisError('product_flavors', varientIndex)
      }
      onBlur={() =>
        HandleOnBlurKpis('product_flavors', varientIndex)
      }
      className={`single-form-select ${el.product_flavors_error?.length ? 'error' : ''
        }`}
    />
    <MessageAlertDiv
      message={el.product_flavors_error}
      type={'error'}
    />
    </div>
    </div>


      <div className="col-md-12">
        <div className="form-outline formInput">
          <label className="form-label" htmlFor="form2Example1">
            Variant KPI
          </label>

         {el.variantKpiState.map((val:any, index:number) => {
            return (
              <div className="row mb-2 sub-container">
                <div className="col-md-3">
                  <Select
                    value={val.variantKpiLevel}
                    placeholder={'Select KPI'}
                    name="kpi_level"
                    onChange={(e) =>
                      handleSelectKPI(e, index, varientIndex)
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
                      const selectedOne = variantKPIs[varientIndex].variantKpiState.find(
                        (kpi:any) => kpi.variantKpiLevel === obj.value && kpi !== val
                      );
                      return !selectedOne || selectedOne === val;
                    })}
                    // onBlur={handleErrorKpis}
                    // onFocus={handleErrorKpis}
                    className={`single-form-select ${val.kpiLevelError ? 'error' : ''
                      }`}
                  />                                 
                  {val.kpiLevelError && (
                    <MessageAlertDiv
                      message={val.kpiLevelError}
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
                      val.variantKpiListingId.map((el:any, childIndex:number) => {
                        const prevOptions = val.variantKpiListingId.slice(
                          0,
                          childIndex
                        );
                        const nextOptions = val.variantKpiListingId.slice(
                          childIndex + 1
                        );
                        const options = productKPIOptions.filter(
                          (option:any) => {
                            const notSelectedInPrev =
                              !prevOptions.some(
                                (prevOption:any) =>
                                  prevOption.variantKpiListingId ===
                                  option.value
                              );
                            const notSelectedInNext =
                              !nextOptions.some(
                                (nextOption:any) =>
                                  nextOption.variantKpiListingId ===
                                  option.value
                              );
                            return (
                              notSelectedInPrev && notSelectedInNext
                            );
                          }
                        );
                        return (
                          <div className="row kpibox">
                            <div className="col-md-5">
                              <Select
                                value={el.variantKpiListingId}
                                placeholder={'Select KPI'}
                                name="kpiListingId"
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
                              varientIndex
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
        {variantKpiError && (
          <MessageAlertDiv message={variantKpiError} type={'error'} />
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
