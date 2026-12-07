# Sanity Clean Content Studio

Congratulations, you have now installed the Sanity Content Studio, an open-source real-time content editing environment connected to the Sanity backend.

Now you can do the following things:

- [Read “getting started” in the docs](https://www.sanity.io/docs/introduction/getting-started?utm_source=readme)
- [Join the Sanity community](https://www.sanity.io/community/join?utm_source=readme)
- [Extend and build plugins](https://www.sanity.io/docs/content-studio/extending?utm_source=readme)

## Nén mô hình 3D tự động

Trường "File mô hình 3D" của dự án dùng ô tải riêng (`components/ModelFileInput.tsx`).
Khi chọn file `.glb`, Studio nén ngay trên trình duyệt bằng glTF-Transform rồi mới tải lên,
với thông số giống lệnh đã dùng tay:

```
gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress webp --simplify false
```

(gộp/dọn hình học, instancing, texture WebP tối đa 2048 px, nén hình học meshopt). Dung lượng
trước/sau hiện ngay dưới ô và được lưu vào mô tả của file. File đã nén Draco hoặc file nén
không nhỏ hơn thì có nút tải file gốc. Nên dùng Chrome hoặc Edge (Safari không mã hoá được WebP,
khi đó texture được giữ nguyên).
