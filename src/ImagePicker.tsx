interface ImagePickerProps {
  onImageSelected: (imageSrc: string) => void;
}
const ImagePicker: React.FC<ImagePickerProps> = ({ onImageSelected }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      onImageSelected(objectUrl);
    }
  };

  return (
    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e)} />
  );
};

export default ImagePicker;
