function setTweenProperties(instance, props)
    for key, value in pairs(props) do
        instance[key] = value
    end
end

return {
    setTweenProperties = setTweenProperties
}

